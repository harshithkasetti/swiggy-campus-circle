import type {
  AIQueryResponse,
  DietaryPreference,
  GroupOrder,
  MCPStatus,
  Restaurant,
  StudentProfile,
} from '../types';

const API_BASE = '/api';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
    ...options,
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      if (body?.detail) {
        message = typeof body.detail === 'string' ? body.detail : JSON.stringify(body.detail);
      }
    } catch {
      // ignore json parse failure
    }
    throw new Error(message);
  }

  return res.json() as Promise<T>;
}

export const api = {
  getMCPStatus(): Promise<MCPStatus> {
    return request<MCPStatus>('/mcp/status');
  },

  getProfile(): Promise<StudentProfile> {
    return request<StudentProfile>('/profile');
  },

  updateProfile(profile: StudentProfile): Promise<StudentProfile> {
    return request<StudentProfile>('/profile', {
      method: 'PUT',
      body: JSON.stringify(profile),
    });
  },

  async listRestaurants(params?: {
    max_budget?: number;
    veg_only?: boolean;
    category?: string;
    max_delivery_mins?: number;
    min_rating?: number;
    search?: string;
  }): Promise<{ data_source: string; is_demo_data: boolean; restaurants: Restaurant[] }> {
    const sp = new URLSearchParams();
    if (params?.max_budget) sp.set('max_budget', String(params.max_budget));
    if (params?.veg_only) sp.set('veg_only', 'true');
    if (params?.category && params.category !== 'All') sp.set('category', params.category);
    if (params?.max_delivery_mins) sp.set('max_delivery_mins', String(params.max_delivery_mins));
    if (params?.min_rating) sp.set('min_rating', String(params.min_rating));
    if (params?.search) sp.set('search', params.search);
    const qs = sp.toString();
    return request(`/restaurants${qs ? `?${qs}` : ''}`);
  },

  getRestaurant(id: string): Promise<Restaurant> {
    return request<Restaurant>(`/restaurants/${encodeURIComponent(id)}`);
  },

  listGroups(): Promise<GroupOrder[]> {
    return request<GroupOrder[]>('/groups');
  },

  getGroup(idOrCode: string): Promise<GroupOrder> {
    return request<GroupOrder>(`/groups/${encodeURIComponent(idOrCode)}`);
  },

  createGroup(payload: {
    group_name: string;
    restaurant_id: string;
    host_name: string;
    host_budget?: number;
    group_budget_cap?: number | null;
    deadline_minutes: number;
    campus_zone: string;
    simulate_friends: boolean;
  }): Promise<GroupOrder> {
    return request<GroupOrder>('/groups', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  joinGroup(payload: {
    room_code: string;
    participant_name: string;
    personal_budget?: number;
  }): Promise<GroupOrder> {
    return request<GroupOrder>('/groups/join', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateGroupCart(
    groupId: string,
    payload: { participant_id: string; menu_item_id: string; quantity: number }
  ): Promise<GroupOrder> {
    return request<GroupOrder>(`/groups/${encodeURIComponent(groupId)}/cart`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  confirmDemoOrder(groupId: string): Promise<GroupOrder> {
    return request<GroupOrder>(`/groups/${encodeURIComponent(groupId)}/confirm-demo`, {
      method: 'POST',
    });
  },

  askAI(payload: {
    query: string;
    budget?: number;
    dietary_preference?: DietaryPreference;
    group_size?: number;
    restaurant_id?: string;
  }): Promise<AIQueryResponse> {
    return request<AIQueryResponse>('/ai/recommend', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};
