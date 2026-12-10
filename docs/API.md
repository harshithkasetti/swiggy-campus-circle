# Swiggy Campus Circle — REST API Documentation

Base URL (local dev): `http://127.0.0.1:8000/api` (proxied via Vite at `/api`).

## Health & MCP Status
- `GET /api/health` — Service health and current MCP adapter status.
- `GET /api/mcp/status` — Detailed Swiggy MCP configuration and active mode (`mcp_live` or `demo_fallback`).

## Student Profile
- `GET /api/profile` — Retrieve current demo student profile.
- `PUT /api/profile` — Update student name, college, campus location, dietary preference, food preferences, and preferred budget.

## Restaurant & Budget Discovery
- `GET /api/restaurants` — Query parameters: `max_budget`, `veg_only`, `category`, `max_delivery_mins`, `min_rating`, `search`. Returns `data_source` (`mcp_live` | `demo_fallback`), `is_demo_data`, and filtered restaurants + matching menu items.
- `GET /api/restaurants/{restaurant_id}` — Fetch full restaurant details and menu.

## Group Ordering & Smart Cart
- `GET /api/groups` — List all active and confirmed demo group orders.
- `GET /api/groups/{group_id}` — Get a group order by ID or room code (e.g., `CC-HOST`).
- `POST /api/groups` — Create a new group order room (supports `group_budget_cap`, `deadline_minutes`, and `simulate_friends`).
- `POST /api/groups/join` — Join an existing group order using `room_code`, `participant_name`, and `personal_budget`.
- `POST /api/groups/{group_id}/cart` — Add, update, or remove a menu item for a specific `participant_id`. Enforces `group_budget_cap`.
- `POST /api/groups/{group_id}/confirm-demo` — Transitions the group order to `demo_confirmed` and generates a simulated `DEMO-SWG-XXXXXX` order ID.

## AI Food Assistant
- `POST /api/ai/recommend` — Accepts `{ query, budget?, dietary_preference?, group_size?, restaurant_id? }`. Returns catalog-grounded recommendations with `mode` (`deterministic_fallback` or `llm_connected`) and explicit disclaimer.
