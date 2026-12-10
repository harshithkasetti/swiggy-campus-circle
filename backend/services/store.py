from __future__ import annotations

import json
import os
import random
import string
from datetime import datetime, timedelta, timezone
from pathlib import Path
from threading import Lock
from typing import Optional

from data.seed_data import SEED_RESTAURANTS
from models.schemas import (
    CartItem,
    CreateGroupOrderRequest,
    GroupOrder,
    JoinGroupOrderRequest,
    Participant,
    StudentProfile,
)

STORE_PATH = Path(__file__).resolve().parent.parent / "data" / "store.json"
_LOCK = Lock()


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def _generate_room_code() -> str:
    chars = string.ascii_uppercase + string.digits
    suffix = "".join(random.choices(chars, k=4))
    return f"CC-{suffix}"


def _default_seed_state() -> dict:
    now = datetime.now(timezone.utc)
    deadline = (now + timedelta(minutes=25)).isoformat()
    rest = SEED_RESTAURANTS[0]
    sample_group = GroupOrder(
        id="grp-demo-hostel4",
        room_code="CC-HOST",
        group_name="Hostel Block 4 Dinner",
        restaurant_id=rest.id,
        restaurant_name=rest.name,
        campus_zone=rest.campus_zone,
        deadline_at=deadline,
        deadline_minutes=25,
        group_budget_cap=600,
        delivery_fee=rest.delivery_fee,
        platform_fee=rest.platform_fee,
        min_order=rest.min_order,
        status="open",
        created_at=now.isoformat(),
        is_simulated_payment=True,
        participants=[
            Participant(
                id="part-aarav",
                name="Aarav (Host)",
                is_host=True,
                personal_budget=150,
                joined_at=now.isoformat(),
                items=[
                    CartItem(
                        menu_item_id="item-nb-1",
                        name="Mini Chicken Dum Biryani",
                        price=139,
                        quantity=1,
                        is_veg=False,
                    )
                ],
            ),
            Participant(
                id="part-diya",
                name="Diya",
                is_host=False,
                personal_budget=150,
                joined_at=now.isoformat(),
                items=[
                    CartItem(
                        menu_item_id="item-nb-2",
                        name="Veg Paneer Tikka Biryani Bowl",
                        price=129,
                        quantity=1,
                        is_veg=True,
                    )
                ],
            ),
            Participant(
                id="part-rohan",
                name="Rohan",
                is_host=False,
                personal_budget=120,
                joined_at=now.isoformat(),
                items=[
                    CartItem(
                        menu_item_id="item-nb-3",
                        name="Egg Biryani Express",
                        price=109,
                        quantity=1,
                        is_veg=False,
                    )
                ],
            ),
        ],
    )

    default_profile = StudentProfile(
        id="student-demo-1",
        name="Ananya",
        college="Christ University (Demo Campus)",
        campus_location="Koramangala Campus Hub",
        dietary_preference="both",
        food_preferences=["Biryani", "Dosa", "Rolls"],
        preferred_budget=150,
        is_demo=True,
    )

    return {
        "profile": default_profile.model_dump(),
        "groups": [sample_group.model_dump()],
    }


def _load_state() -> dict:
    if not STORE_PATH.exists():
        state = _default_seed_state()
        _save_state(state)
        return state
    try:
        with STORE_PATH.open("r", encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        state = _default_seed_state()
        _save_state(state)
        return state


def _save_state(state: dict) -> None:
    os.makedirs(STORE_PATH.parent, exist_ok=True)
    with STORE_PATH.open("w", encoding="utf-8") as f:
        json.dump(state, f, indent=2)


class CampusStore:
    def get_profile(self) -> StudentProfile:
        with _LOCK:
            state = _load_state()
            return StudentProfile(**state["profile"])

    def save_profile(self, profile: StudentProfile) -> StudentProfile:
        with _LOCK:
            state = _load_state()
            state["profile"] = profile.model_dump()
            _save_state(state)
            return profile

    def list_groups(self) -> list[GroupOrder]:
        with _LOCK:
            state = _load_state()
            return [GroupOrder(**g) for g in state.get("groups", [])]

    def get_group(self, group_id: str) -> Optional[GroupOrder]:
        with _LOCK:
            state = _load_state()
            for g in state.get("groups", []):
                if g["id"] == group_id or g["room_code"].upper() == group_id.upper():
                    return GroupOrder(**g)
            return None

    def create_group(self, req: CreateGroupOrderRequest) -> GroupOrder:
        rest = next((r for r in SEED_RESTAURANTS if r.id == req.restaurant_id), None)
        if not rest:
            raise ValueError(f"Restaurant '{req.restaurant_id}' not found")

        now = datetime.now(timezone.utc)
        deadline = (now + timedelta(minutes=req.deadline_minutes)).isoformat()
        group_id = f"grp-{''.join(random.choices(string.ascii_lowercase + string.digits, k=6))}"
        room_code = _generate_room_code()

        host_participant = Participant(
            id=f"part-{''.join(random.choices(string.ascii_lowercase + string.digits, k=5))}",
            name=f"{req.host_name} (Host)",
            is_host=True,
            personal_budget=req.host_budget,
            joined_at=now.isoformat(),
            items=[],
        )
        participants = [host_participant]

        if req.simulate_friends and rest.menu:
            sample_item_1 = rest.menu[0]
            sample_item_2 = rest.menu[min(1, len(rest.menu) - 1)]
            participants.append(
                Participant(
                    id=f"part-sim-{''.join(random.choices(string.ascii_lowercase + string.digits, k=4))}",
                    name="Kabir (Demo Friend)",
                    is_host=False,
                    personal_budget=150,
                    joined_at=now.isoformat(),
                    items=[
                        CartItem(
                            menu_item_id=sample_item_1.id,
                            name=sample_item_1.name,
                            price=sample_item_1.price,
                            quantity=1,
                            is_veg=sample_item_1.is_veg,
                        )
                    ],
                )
            )
            participants.append(
                Participant(
                    id=f"part-sim-{''.join(random.choices(string.ascii_lowercase + string.digits, k=4))}",
                    name="Meera (Demo Friend)",
                    is_host=False,
                    personal_budget=120,
                    joined_at=now.isoformat(),
                    items=[
                        CartItem(
                            menu_item_id=sample_item_2.id,
                            name=sample_item_2.name,
                            price=sample_item_2.price,
                            quantity=1,
                            is_veg=sample_item_2.is_veg,
                        )
                    ],
                )
            )

        group = GroupOrder(
            id=group_id,
            room_code=room_code,
            group_name=req.group_name,
            restaurant_id=rest.id,
            restaurant_name=rest.name,
            campus_zone=req.campus_zone or rest.campus_zone,
            deadline_at=deadline,
            deadline_minutes=req.deadline_minutes,
            group_budget_cap=req.group_budget_cap,
            delivery_fee=rest.delivery_fee,
            platform_fee=rest.platform_fee,
            min_order=rest.min_order,
            status="open",
            created_at=now.isoformat(),
            participants=participants,
            is_simulated_payment=True,
        )

        with _LOCK:
            state = _load_state()
            state["groups"].insert(0, group.model_dump())
            _save_state(state)
        return group

    def join_group(self, req: JoinGroupOrderRequest) -> GroupOrder:
        with _LOCK:
            state = _load_state()
            for idx, g in enumerate(state.get("groups", [])):
                if g["room_code"].upper() == req.room_code.strip().upper():
                    if g["status"] == "demo_confirmed":
                        raise ValueError("This demo group order is already confirmed.")
                    new_part = Participant(
                        id=f"part-{''.join(random.choices(string.ascii_lowercase + string.digits, k=5))}",
                        name=req.participant_name.strip(),
                        is_host=False,
                        personal_budget=req.personal_budget,
                        joined_at=_now_iso(),
                        items=[],
                    )
                    g["participants"].append(new_part.model_dump())
                    state["groups"][idx] = g
                    _save_state(state)
                    return GroupOrder(**g)
            raise ValueError(f"No group order found with room code '{req.room_code}'.")

    def update_cart_item(
        self, group_id: str, participant_id: str, menu_item_id: str, quantity: int
    ) -> GroupOrder:
        with _LOCK:
            state = _load_state()
            for idx, g in enumerate(state.get("groups", [])):
                if g["id"] != group_id:
                    continue
                if g["status"] == "demo_confirmed":
                    raise ValueError("Order is already confirmed in demo mode.")

                rest = next((r for r in SEED_RESTAURANTS if r.id == g["restaurant_id"]), None)
                if not rest:
                    raise ValueError("Restaurant not found for group order.")

                menu_item = next((m for m in rest.menu if m.id == menu_item_id), None)
                if not menu_item:
                    raise ValueError("Menu item not found.")

                group_obj = GroupOrder(**g)
                target_part = next(
                    (p for p in group_obj.participants if p.id == participant_id), None
                )
                if not target_part:
                    raise ValueError("Participant not found in group.")

                # Build prospective items list
                updated_items = [item for item in target_part.items if item.menu_item_id != menu_item_id]
                if quantity > 0:
                    updated_items.append(
                        CartItem(
                            menu_item_id=menu_item.id,
                            name=menu_item.name,
                            price=menu_item.price,
                            quantity=quantity,
                            is_veg=menu_item.is_veg,
                        )
                    )

                # Check explicit group budget cap before committing
                if group_obj.group_budget_cap is not None:
                    other_subtotal = sum(
                        p.subtotal for p in group_obj.participants if p.id != participant_id
                    )
                    prospective_part_subtotal = sum(i.price * i.quantity for i in updated_items)
                    if other_subtotal + prospective_part_subtotal > group_obj.group_budget_cap:
                        raise ValueError(
                            f"Adding this item exceeds the configured group budget cap of ₹{group_obj.group_budget_cap}."
                        )

                target_part.items = updated_items
                state["groups"][idx] = group_obj.model_dump()
                _save_state(state)
                return group_obj

            raise ValueError("Group order not found.")

    def confirm_demo_order(self, group_id: str) -> GroupOrder:
        with _LOCK:
            state = _load_state()
            for idx, g in enumerate(state.get("groups", [])):
                if g["id"] == group_id:
                    total_items = sum(len(p["items"]) for p in g["participants"])
                    if total_items == 0:
                        raise ValueError("Add at least one item to the group cart before confirming.")
                    g["status"] = "demo_confirmed"
                    g["demo_order_id"] = f"DEMO-SWG-{''.join(random.choices(string.digits, k=6))}"
                    state["groups"][idx] = g
                    _save_state(state)
                    return GroupOrder(**g)
            raise ValueError("Group order not found.")
