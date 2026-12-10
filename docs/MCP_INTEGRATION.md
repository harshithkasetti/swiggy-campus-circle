# Swiggy MCP Integration Guide

## Overview
Swiggy exposes its commerce infrastructure via the **Swiggy Builders Club MCP Platform** using the open-source **Model Context Protocol (MCP)** over Streamable HTTP (JSON-RPC 2.0).

Official Food MCP Endpoint: `https://mcp.swiggy.com/food`  
Authentication: **OAuth 2.1 with PKCE** (`Authorization: Bearer <user_token>`)  
Manifest & Docs: `https://github.com/Swiggy/swiggy-mcp-server-manifest` and `https://mcp.swiggy.com/builders/docs/index.md`

## Implementation in Swiggy Campus Circle
All MCP interactions are isolated in [`backend/services/mcp_adapter.py`](../backend/services/mcp_adapter.py) (`SwiggyMCPAdapter`):
- **Documented Tools Targeted:** `search_restaurants` and `get_restaurant_menu`.
- **Security:** `SWIGGY_MCP_TOKEN` is read only on the backend from environment variables and is never exposed to the React frontend.
- **Graceful Fallback:** When `SWIGGY_MCP_TOKEN` is unset or the upstream endpoint is unreachable, the adapter serves curated campus demo data and tags every response with `data_source: "demo_fallback"`.
- **Honest UI Labeling:** The UI displays a `Demo Data` / `MCP Live` indicator in the top navbar, on the Discovery page, and on the Rewards & Impact page. Simulated checkouts never claim to place real Swiggy orders.

## Connecting Live Swiggy MCP Later
1. Obtain an OAuth 2.1 Bearer token through the Swiggy Builders Club portal.
2. Copy `.env.example` to `.env` and set:
   ```env
   SWIGGY_MCP_URL=https://mcp.swiggy.com/food
   SWIGGY_MCP_TOKEN=your_oauth_bearer_token_here
   ```
3. Restart the FastAPI backend. Check `GET /api/mcp/status` to verify `active_mode: "mcp_live"`.
