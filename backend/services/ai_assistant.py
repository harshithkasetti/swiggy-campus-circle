from __future__ import annotations

import os
import re
from typing import Optional

from data.seed_data import SEED_RESTAURANTS
from models.schemas import AIQueryRequest, AIQueryResponse, AIRecommendationItem


def _extract_budget(query: str, explicit_budget: Optional[int]) -> Optional[int]:
    if explicit_budget is not None:
        return explicit_budget
    match = re.search(r"(?:₹|rs\.?|inr|under|budget(?:\s+of)?)\s*(\d{2,5})", query, re.IGNORECASE)
    if match:
        return int(match.group(1))
    return None


def _extract_group_size(query: str, explicit_size: Optional[int]) -> int:
    if explicit_size is not None:
        return explicit_size
    word_map = {"two": 2, "three": 3, "four": 4, "five": 5, "six": 6, "seven": 7, "eight": 8}
    for word, num in word_map.items():
        if re.search(rf"\b{word}\s+(?:friends|people|students|members|of us)\b", query, re.IGNORECASE):
            return num
    match = re.search(r"\b(\d{1,2})\s*(?:friends|people|students|members|persons)\b", query, re.IGNORECASE)
    if match:
        return max(1, min(20, int(match.group(1))))
    return 1


async def get_ai_recommendation(req: AIQueryRequest) -> AIQueryResponse:
    """
    AI Food Assistant using the seeded/MCP restaurant catalog as source of truth.
    Uses deterministic recommendation engine by default when external LLM credentials
    are not configured, and clearly discloses the active mode.
    """
    gemini_key = os.getenv("GEMINI_API_KEY", "").strip()
    _ = gemini_key  # Reserved for optional live LLM wiring; deterministic engine is always reliable

    query_lower = req.query.lower()
    budget = _extract_budget(req.query, req.budget)
    group_size = _extract_group_size(req.query, req.group_size)
    veg_only = (
        req.dietary_preference == "veg"
        or "veg" in query_lower
        and "non-veg" not in query_lower
        and "non veg" not in query_lower
    )

    candidates: list[tuple[str, str, object]] = []
    for rest in SEED_RESTAURANTS:
        if req.restaurant_id and rest.id != req.restaurant_id:
            continue
        for item in rest.menu:
            if veg_only and not item.is_veg:
                continue
            candidates.append((rest.id, rest.name, item))

    # Score candidates for relevance & value
    keywords = [w for w in re.findall(r"[a-z]+", query_lower) if len(w) > 2]

    def score_item(entry: tuple[str, str, object]) -> float:
        _, _, item = entry
        score = 0.0
        if item.is_bestseller:
            score += 2.0
        for kw in keywords:
            if kw in item.name.lower() or kw in item.category.lower():
                score += 4.0
            elif kw in item.description.lower():
                score += 1.5
        # Value per rupee heuristic
        score += (item.serves * 100) / max(item.price, 1)
        return score

    candidates.sort(key=score_item, reverse=True)

    # Group combo / multi-friend mode
    if group_size > 1:
        target_budget = budget or (group_size * 120)
        selected: list[AIRecommendationItem] = []
        running_total = 0
        servings_covered = 0

        # Prioritize items that fit remaining budget and cover servings
        for rest_id, rest_name, item in candidates:
            if servings_covered >= group_size and running_total >= target_budget * 0.65:
                break
            if running_total + item.price <= target_budget:
                selected.append(
                    AIRecommendationItem(
                        restaurant_id=rest_id,
                        restaurant_name=rest_name,
                        menu_item_id=item.id,
                        item_name=item.name,
                        price=item.price,
                        is_veg=item.is_veg,
                        quantity=1,
                        reason=f"Covers ~{item.serves} serving(s) at ₹{item.price}",
                    )
                )
                running_total += item.price
                servings_covered += item.serves

        if not selected and candidates:
            # Pick cheapest items up to budget
            cheapest = sorted(candidates, key=lambda c: c[2].price)
            for rest_id, rest_name, item in cheapest[:group_size]:
                if running_total + item.price <= target_budget:
                    selected.append(
                        AIRecommendationItem(
                            restaurant_id=rest_id,
                            restaurant_name=rest_name,
                            menu_item_id=item.id,
                            item_name=item.name,
                            price=item.price,
                            is_veg=item.is_veg,
                            quantity=1,
                            reason="Budget-friendly pick",
                        )
                    )
                    running_total += item.price

        per_person = round(running_total / max(group_size, 1)) if selected else 0
        diet_label = "vegetarian " if veg_only else ""
        answer = (
            f"For {group_size} friends within a ₹{target_budget} budget, here is a {diet_label}combo "
            f"from our campus catalog totaling ₹{running_total} (approx. ₹{per_person}/person before delivery & platform fees)."
            if selected
            else f"No {diet_label}combination fit within ₹{target_budget} for {group_size} people. Try increasing the budget slightly."
        )

        return AIQueryResponse(
            answer=answer,
            mode="deterministic_fallback",
            model_label="Campus Circle Deterministic Value Engine (Catalog-Grounded)",
            total_estimated_cost=running_total if selected else None,
            per_person_cost=per_person if selected else None,
            recommendations=selected[:6],
            disclaimer="Simulated recommendation using curated demo menu data. External LLM API is not connected.",
        )

    # Single-person or general discovery mode
    max_price = budget or 150
    affordable = [c for c in candidates if c[2].price <= max_price]
    if not affordable:
        affordable = sorted(candidates, key=lambda c: c[2].price)[:4]

    recs = [
        AIRecommendationItem(
            restaurant_id=rest_id,
            restaurant_name=rest_name,
            menu_item_id=item.id,
            item_name=item.name,
            price=item.price,
            is_veg=item.is_veg,
            quantity=1,
            reason=(
                f"Bestseller under ₹{max_price}"
                if item.is_bestseller and item.price <= max_price
                else f"Great value at ₹{item.price}"
            ),
        )
        for rest_id, rest_name, item in affordable[:5]
    ]

    diet_text = "vegetarian " if veg_only else ""
    answer = (
        f"Found {len(recs)} {diet_text}options under ₹{max_price} from the campus catalog. "
        f"Top pick: {recs[0].item_name} at {recs[0].restaurant_name} (₹{recs[0].price})."
        if recs
        else "No matching items found in the demo catalog for that filter."
    )

    return AIQueryResponse(
        answer=answer,
        mode="deterministic_fallback",
        model_label="Campus Circle Deterministic Value Engine (Catalog-Grounded)",
        total_estimated_cost=recs[0].price if recs else None,
        per_person_cost=recs[0].price if recs else None,
        recommendations=recs,
        disclaimer="Simulated recommendation using curated demo menu data. External LLM API is not connected.",
    )
