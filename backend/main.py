from __future__ import annotations

import os
from pathlib import Path
from typing import Optional

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from models.schemas import (
    AIQueryRequest,
    AIQueryResponse,
    CreateGroupOrderRequest,
    GroupOrder,
    JoinGroupOrderRequest,
    Restaurant,
    StudentProfile,
    UpdateCartItemRequest,
)
from services.ai_assistant import get_ai_recommendation
from services.mcp_adapter import SwiggyMCPAdapter
from services.store import CampusStore

load_dotenv()

app = FastAPI(
    title="Swiggy Campus Circle API",
    description="Prototype backend for Swiggy Food for Thought 2.0 — Campus Circle group ordering & budget discovery.",
    version="1.0.0",
)

cors_origins = [
    origin.strip()
    for origin in os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

store = CampusStore()
mcp_adapter = SwiggyMCPAdapter()


@app.get("/api/health")
def health_check() -> dict:
    return {
        "status": "ok",
        "service": "swiggy-campus-circle-api",
        "mcp": mcp_adapter.get_status(),
    }


@app.get("/api/mcp/status")
def mcp_status() -> dict:
    return mcp_adapter.get_status()


@app.get("/api/profile", response_model=StudentProfile)
def get_profile() -> StudentProfile:
    return store.get_profile()


@app.put("/api/profile", response_model=StudentProfile)
def update_profile(profile: StudentProfile) -> StudentProfile:
    return store.save_profile(profile)


@app.get("/api/restaurants")
async def list_restaurants(
    campus_zone: Optional[str] = Query(default=None),
    max_budget: Optional[int] = Query(default=None, ge=20, le=5000),
    veg_only: bool = Query(default=False),
    category: Optional[str] = Query(default=None),
    max_delivery_mins: Optional[int] = Query(default=None, ge=5, le=120),
    min_rating: Optional[float] = Query(default=None, ge=1.0, le=5.0),
    search: Optional[str] = Query(default=None),
) -> dict:
    restaurants, data_source = await mcp_adapter.discover_restaurants(
        campus_zone=campus_zone,
        max_budget=max_budget,
        veg_only=veg_only,
        category=category,
        max_delivery_mins=max_delivery_mins,
        min_rating=min_rating,
        search=search,
    )
    return {
        "data_source": data_source,
        "is_demo_data": data_source != "mcp_live",
        "count": len(restaurants),
        "restaurants": [r.model_dump() for r in restaurants],
    }


@app.get("/api/restaurants/{restaurant_id}", response_model=Restaurant)
async def get_restaurant(restaurant_id: str) -> Restaurant:
    rest = await mcp_adapter.get_restaurant(restaurant_id)
    if not rest:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    return rest


@app.get("/api/groups", response_model=list[GroupOrder])
def list_groups() -> list[GroupOrder]:
    return store.list_groups()


@app.get("/api/groups/{group_id}", response_model=GroupOrder)
def get_group(group_id: str) -> GroupOrder:
    group = store.get_group(group_id)
    if not group:
        raise HTTPException(status_code=404, detail="Group order not found")
    return group


@app.post("/api/groups", response_model=GroupOrder)
def create_group(req: CreateGroupOrderRequest) -> GroupOrder:
    try:
        return store.create_group(req)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/groups/join", response_model=GroupOrder)
def join_group(req: JoinGroupOrderRequest) -> GroupOrder:
    try:
        return store.join_group(req)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@app.post("/api/groups/{group_id}/cart", response_model=GroupOrder)
def update_group_cart(group_id: str, req: UpdateCartItemRequest) -> GroupOrder:
    try:
        return store.update_cart_item(
            group_id=group_id,
            participant_id=req.participant_id,
            menu_item_id=req.menu_item_id,
            quantity=req.quantity,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/groups/{group_id}/confirm-demo", response_model=GroupOrder)
def confirm_demo_order(group_id: str) -> GroupOrder:
    try:
        return store.confirm_demo_order(group_id)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/ai/recommend", response_model=AIQueryResponse)
async def ai_recommend(req: AIQueryRequest) -> AIQueryResponse:
    return await get_ai_recommendation(req)


# Serve built React frontend (dist/) in production / single-service deployments
DIST_DIR = Path(__file__).resolve().parent.parent / "dist"
if DIST_DIR.is_dir():
    assets_dir = DIST_DIR / "assets"
    if assets_dir.is_dir():
        app.mount("/assets", StaticFiles(directory=str(assets_dir)), name="assets")

    @app.get("/{full_path:path}")
    def serve_spa(full_path: str):
        if full_path.startswith("api/"):
            raise HTTPException(status_code=404, detail="API route not found")
        candidate = DIST_DIR / full_path
        if full_path and candidate.is_file():
            return FileResponse(str(candidate))
        return FileResponse(str(DIST_DIR / "index.html"))


if __name__ == "__main__":
    import uvicorn

    port = int(os.getenv("BACKEND_PORT", os.getenv("PORT", "8000")))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)
