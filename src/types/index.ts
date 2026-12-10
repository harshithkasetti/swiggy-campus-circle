export type DietaryPreference = 'veg' | 'non-veg' | 'both';
export type DataSource = 'mcp_live' | 'demo_fallback';

export interface StudentProfile {
  id: string;
  name: string;
  college: string;
  campus_location: string;
  dietary_preference: DietaryPreference;
  food_preferences: string[];
  preferred_budget: number;
  is_demo: boolean;
}

export interface MenuItem {
  id: string;
  restaurant_id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  is_veg: boolean;
  is_bestseller: boolean;
  serves: number;
  image_url: string;
  tags: string[];
}

export interface Restaurant {
  id: string;
  name: string;
  cuisine: string[];
  rating: number;
  delivery_time_mins: number;
  distance_km: number;
  cost_for_one: number;
  delivery_fee: number;
  platform_fee: number;
  min_order: number;
  is_pure_veg: boolean;
  campus_zone: string;
  image_url: string;
  promo_tag?: string | null;
  menu: MenuItem[];
  data_source: DataSource;
}

export interface CartItem {
  menu_item_id: string;
  name: string;
  price: number;
  quantity: number;
  is_veg: boolean;
}

export interface Participant {
  id: string;
  name: string;
  is_host: boolean;
  personal_budget?: number | null;
  items: CartItem[];
  joined_at: string;
}

export interface GroupOrder {
  id: string;
  room_code: string;
  group_name: string;
  restaurant_id: string;
  restaurant_name: string;
  campus_zone: string;
  deadline_at: string;
  deadline_minutes: number;
  group_budget_cap?: number | null;
  delivery_fee: number;
  platform_fee: number;
  min_order: number;
  status: 'open' | 'locked' | 'demo_confirmed';
  demo_order_id?: string | null;
  created_at: string;
  participants: Participant[];
  is_simulated_payment: boolean;
}

export interface AIRecommendationItem {
  restaurant_id: string;
  restaurant_name: string;
  menu_item_id: string;
  item_name: string;
  price: number;
  is_veg: boolean;
  quantity: number;
  reason: string;
}

export interface AIQueryResponse {
  answer: string;
  mode: 'llm_connected' | 'deterministic_fallback';
  model_label: string;
  total_estimated_cost?: number | null;
  per_person_cost?: number | null;
  recommendations: AIRecommendationItem[];
  disclaimer: string;
}

export interface MCPStatus {
  configured: boolean;
  endpoint: string;
  protocol: string;
  auth_scheme: string;
  supported_tools: string[];
  active_mode: DataSource;
  last_error?: string | null;
  note: string;
}
