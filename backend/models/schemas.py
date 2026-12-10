from __future__ import annotations

from typing import Literal, Optional
from pydantic import BaseModel, Field


DietaryPreference = Literal["veg", "non-veg", "both"]
DataSource = Literal["mcp_live", "demo_fallback"]


class StudentProfile(BaseModel):
    id: str = "student-demo-1"
    name: str = Field(..., min_length=1, max_length=80)
    college: str = Field(..., min_length=1, max_length=120)
    campus_location: str = Field(..., min_length=1, max_length=120)
    dietary_preference: DietaryPreference = "both"
    food_preferences: list[str] = Field(default_factory=list)
    preferred_budget: int = Field(default=150, ge=30, le=2000)
    is_demo: bool = True


class MenuItem(BaseModel):
    id: str
    restaurant_id: str
    name: str
    description: str
    price: int = Field(..., gt=0)
    category: str
    is_veg: bool
    is_bestseller: bool = False
    serves: int = 1
    image_url: str
    tags: list[str] = Field(default_factory=list)


class Restaurant(BaseModel):
    id: str
    name: str
    cuisine: list[str]
    rating: float = Field(..., ge=1.0, le=5.0)
    delivery_time_mins: int = Field(..., gt=0)
    distance_km: float = Field(..., ge=0.0)
    cost_for_one: int = Field(..., gt=0)
    delivery_fee: int = Field(..., ge=0)
    platform_fee: int = Field(default=6, ge=0)
    min_order: int = Field(default=99, ge=0)
    is_pure_veg: bool = False
    campus_zone: str
    image_url: str
    promo_tag: Optional[str] = None
    menu: list[MenuItem] = Field(default_factory=list)
    data_source: DataSource = "demo_fallback"


class CartItem(BaseModel):
    menu_item_id: str
    name: str
    price: int
    quantity: int = Field(..., ge=1, le=20)
    is_veg: bool


class Participant(BaseModel):
    id: str
    name: str
    is_host: bool = False
    personal_budget: Optional[int] = Field(default=None, ge=30, le=5000)
    items: list[CartItem] = Field(default_factory=list)
    joined_at: str

    @property
    def subtotal(self) -> int:
        return sum(item.price * item.quantity for item in self.items)


class CreateGroupOrderRequest(BaseModel):
    group_name: str = Field(..., min_length=2, max_length=80)
    restaurant_id: str
    host_name: str = Field(..., min_length=1, max_length=60)
    host_budget: Optional[int] = Field(default=150, ge=30, le=5000)
    group_budget_cap: Optional[int] = Field(default=None, ge=50, le=20000)
    deadline_minutes: int = Field(default=20, ge=5, le=120)
    campus_zone: str = "Koramangala Campus Hub"
    simulate_friends: bool = True


class JoinGroupOrderRequest(BaseModel):
    room_code: str = Field(..., min_length=4, max_length=12)
    participant_name: str = Field(..., min_length=1, max_length=60)
    personal_budget: Optional[int] = Field(default=150, ge=30, le=5000)


class UpdateCartItemRequest(BaseModel):
    participant_id: str
    menu_item_id: str
    quantity: int = Field(..., ge=0, le=20)


class GroupOrder(BaseModel):
    id: str
    room_code: str
    group_name: str
    restaurant_id: str
    restaurant_name: str
    campus_zone: str
    deadline_at: str
    deadline_minutes: int
    group_budget_cap: Optional[int] = None
    delivery_fee: int
    platform_fee: int
    min_order: int
    status: Literal["open", "locked", "demo_confirmed"] = "open"
    demo_order_id: Optional[str] = None
    created_at: str
    participants: list[Participant] = Field(default_factory=list)
    is_simulated_payment: bool = True


class AIQueryRequest(BaseModel):
    query: str = Field(..., min_length=2, max_length=500)
    budget: Optional[int] = Field(default=None, ge=20, le=10000)
    dietary_preference: DietaryPreference = "both"
    group_size: Optional[int] = Field(default=None, ge=1, le=30)
    restaurant_id: Optional[str] = None


class AIRecommendationItem(BaseModel):
    restaurant_id: str
    restaurant_name: str
    menu_item_id: str
    item_name: str
    price: int
    is_veg: bool
    quantity: int = 1
    reason: str


class AIQueryResponse(BaseModel):
    answer: str
    mode: Literal["llm_connected", "deterministic_fallback"]
    model_label: str
    total_estimated_cost: Optional[int] = None
    per_person_cost: Optional[int] = None
    recommendations: list[AIRecommendationItem] = Field(default_factory=list)
    disclaimer: str
