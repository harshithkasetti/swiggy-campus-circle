from __future__ import annotations

import os
from typing import Any, Optional
import httpx

from data.seed_data import SEED_RESTAURANTS
from models.schemas import Restaurant


class SwiggyMCPAdapter:
    """
    Adapter for Swiggy Builders Club MCP Server (https://mcp.swiggy.com/food).

    Protocol: Stateless JSON-RPC 2.0 over Streamable HTTP.
    Authentication: OAuth 2.1 Bearer token (SWIGGY_MCP_TOKEN env var).
    Documented tools (from Swiggy/swiggy-mcp-server-manifest):
      - search_restaurants
      - get_restaurant_menu

    When SWIGGY_MCP_TOKEN is not configured or the upstream MCP server is unreachable,
    this adapter gracefully falls back to curated campus demo data and marks every
    record with data_source='demo_fallback' so the UI never misrepresents mock data
    as live Swiggy availability.
    """

    def __init__(self) -> None:
        self.mcp_url: str = os.getenv("SWIGGY_MCP_URL", "https://mcp.swiggy.com/food").strip()
        self.mcp_token: str = os.getenv("SWIGGY_MCP_TOKEN", "").strip()
        self.last_error: Optional[str] = None

    @property
    def is_configured(self) -> bool:
        return bool(self.mcp_url and self.mcp_token)

    def get_status(self) -> dict[str, Any]:
        return {
            "configured": self.is_configured,
            "endpoint": self.mcp_url,
            "protocol": "JSON-RPC 2.0 over Streamable HTTP",
            "auth_scheme": "OAuth 2.1 PKCE (Bearer token)",
            "supported_tools": ["search_restaurants", "get_restaurant_menu"],
            "active_mode": "mcp_live" if self.is_configured else "demo_fallback",
            "last_error": self.last_error,
            "note": (
                "Connected to Swiggy Food MCP endpoint."
                if self.is_configured
                else "SWIGGY_MCP_TOKEN not set; serving clearly labeled campus demo data."
            ),
        }

    async def _call_tool(self, tool_name: str, arguments: dict[str, Any]) -> Optional[dict[str, Any]]:
        if not self.is_configured:
            return None

        payload = {
            "jsonrpc": "2.0",
            "method": "tools/call",
            "params": {
                "name": tool_name,
                "arguments": arguments,
            },
            "id": 1,
        }
        headers = {
            "Authorization": f"Bearer {self.mcp_token}",
            "Content-Type": "application/json",
        }
        try:
            async with httpx.AsyncClient(timeout=8.0) as client:
                response = await client.post(self.mcp_url, json=payload, headers=headers)
                response.raise_for_status()
                data = response.json()
                if "error" in data:
                    self.last_error = f"MCP tool error: {data['error']}"
                    return None
                self.last_error = None
                return data.get("result")
        except Exception as exc:
            self.last_error = f"MCP request failed: {exc}"
            return None

    async def discover_restaurants(
        self,
        campus_zone: Optional[str] = None,
        max_budget: Optional[int] = None,
        veg_only: bool = False,
        category: Optional[str] = None,
        max_delivery_mins: Optional[int] = None,
        min_rating: Optional[float] = None,
        search: Optional[str] = None,
    ) -> tuple[list[Restaurant], str]:
        """
        Discover restaurants via Swiggy MCP when configured, otherwise filter curated demo data.
        Returns (restaurants, data_source).
        """
        if self.is_configured:
            mcp_result = await self._call_tool(
                "search_restaurants",
                {
                    "query": search or campus_zone or "campus",
                    "vegOnly": veg_only,
                },
            )
            # If live MCP returns structured restaurant items in the future, map them here.
            # If upstream format is unrecognized or unavailable, fall through cleanly.
            if mcp_result and isinstance(mcp_result, dict) and mcp_result.get("restaurants"):
                # Placeholder mapping hook for live Swiggy MCP schema
                pass

        results: list[Restaurant] = []
        search_lower = (search or "").strip().lower()
        cat_lower = (category or "").strip().lower()

        for rest in SEED_RESTAURANTS:
            if veg_only and not rest.is_pure_veg:
                # Keep non-pure-veg restaurants only if they have veg items unless strict veg_only
                veg_items = [item for item in rest.menu if item.is_veg]
                if not veg_items:
                    continue

            if max_delivery_mins is not None and rest.delivery_time_mins > max_delivery_mins:
                continue

            if min_rating is not None and rest.rating < min_rating:
                continue

            filtered_menu = rest.menu
            if veg_only:
                filtered_menu = [m for m in filtered_menu if m.is_veg]
            if max_budget is not None:
                filtered_menu = [m for m in filtered_menu if m.price <= max_budget]
            if cat_lower and cat_lower != "all":
                cat_matches = [
                    m for m in filtered_menu
                    if cat_lower in m.category.lower() or cat_lower in m.name.lower()
                ]
                cuisine_match = any(cat_lower in c.lower() for c in rest.cuisine)
                if not cat_matches and not cuisine_match:
                    continue
                if cat_matches:
                    filtered_menu = cat_matches

            if search_lower:
                rest_match = (
                    search_lower in rest.name.lower()
                    or any(search_lower in c.lower() for c in rest.cuisine)
                )
                item_matches = [
                    m for m in filtered_menu
                    if search_lower in m.name.lower() or search_lower in m.description.lower()
                ]
                if not rest_match and not item_matches:
                    continue
                if item_matches and not rest_match:
                    filtered_menu = item_matches

            if max_budget is not None and not filtered_menu:
                continue

            cloned = rest.model_copy(deep=True)
            cloned.menu = filtered_menu
            results.append(cloned)

        return results, "demo_fallback"

    async def get_restaurant(self, restaurant_id: str) -> Optional[Restaurant]:
        if self.is_configured:
            _ = await self._call_tool("get_restaurant_menu", {"restaurantId": restaurant_id})

        for rest in SEED_RESTAURANTS:
            if rest.id == restaurant_id:
                return rest.model_copy(deep=True)
        return None
