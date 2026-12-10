import React from 'react';
import {
  MapPin,
  Wallet,
  Users,
  Plus,
  Sparkles,
  Star,
  Clock,
  Award,
  ArrowRight,
  Info,
} from 'lucide-react';
import type { GroupOrder, Restaurant, StudentProfile } from '../types';
import { FoodImage } from '../components/FoodImage';
import type { AppTab } from '../components/Navbar';

interface HomeDashboardPageProps {
  profile: StudentProfile;
  restaurants: Restaurant[];
  groups: GroupOrder[];
  onNavigate: (tab: AppTab) => void;
  onSelectCategory: (category: string) => void;
  onOpenRestaurant: (restaurant: Restaurant) => void;
  onOpenGroup: (groupId: string) => void;
  onCreateGroupQuick: () => void;
}

const POPULAR_CATEGORIES = [
  'Biryani',
  'Dosa',
  'Idli',
  'Meals',
  'Fried Rice',
  'Rolls',
  'Sandwiches',
  'Pizza',
  'Burgers',
];

export const HomeDashboardPage: React.FC<HomeDashboardPageProps> = ({
  profile,
  restaurants,
  groups,
  onNavigate,
  onSelectCategory,
  onOpenRestaurant,
  onOpenGroup,
  onCreateGroupQuick,
}) => {
  const activeGroups = groups.filter((g) => g.status === 'open');
  const affordableItems = restaurants
    .flatMap((r) =>
      r.menu
        .filter((m) => m.price <= profile.preferred_budget)
        .map((m) => ({ restaurant: r, item: m }))
    )
    .slice(0, 4);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 pb-24 space-y-8">
      {/* Greeting & Quick Action Banner */}
      <section className="card-surface p-5 sm:p-7 bg-gradient-to-r from-[#FFF3E8] via-white to-white border-orange-200/80">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-stone-600">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-orange-200 text-stone-800">
                <MapPin className="w-3.5 h-3.5 text-[#FC8019]" />
                {profile.campus_location}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-stone-200">
                {profile.college}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900">
              Hey {profile.name}, hungry on campus?
            </h1>
            <p className="text-sm text-stone-600 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 font-semibold text-stone-800">
                <Wallet className="w-4 h-4 text-[#FC8019]" />
                Personal Budget: ₹{profile.preferred_budget}
              </span>
              <span className="text-stone-400">•</span>
              <span>Split delivery fees with your hostel circle</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onCreateGroupQuick}
              className="px-5 py-3 rounded-xl bg-[#FC8019] hover:bg-[#E56D0C] text-white font-bold text-sm flex items-center gap-2 shadow-sm cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Create Group Order</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('ai')}
              className="px-4 py-3 rounded-xl bg-white hover:bg-stone-50 border border-stone-200 text-stone-800 font-bold text-sm flex items-center gap-2 cursor-pointer transition-colors"
            >
              <Sparkles className="w-4 h-4 text-[#FC8019]" />
              <span>Ask AI Food Assistant</span>
            </button>
          </div>
        </div>
      </section>

      {/* Active Group Orders */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-stone-900 flex items-center gap-2">
              <Users className="w-5 h-5 text-[#FC8019]" />
              <span>Active Campus Group Orders</span>
            </h2>
            <p className="text-xs text-stone-500">
              Join an open hostel room or inspect a live group cart
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('group')}
            className="text-xs font-bold text-[#FC8019] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>All Rooms</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {activeGroups.length === 0 ? (
          <div className="card-surface p-6 text-center space-y-2">
            <p className="text-sm font-semibold text-stone-700">
              No open group orders right now.
            </p>
            <button
              type="button"
              onClick={onCreateGroupQuick}
              className="px-4 py-2 rounded-xl bg-[#FC8019] text-white text-xs font-bold cursor-pointer"
            >
              Start the first one
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {activeGroups.slice(0, 2).map((grp) => {
              const subtotal = grp.participants.reduce(
                (acc, p) => acc + p.items.reduce((s, i) => s + i.price * i.quantity, 0),
                0
              );
              return (
                <div
                  key={grp.id}
                  className="card-surface card-surface-hover p-4 sm:p-5 flex items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-[#FFF3E8] text-[#FC8019] text-xs font-extrabold tracking-wide">
                        {grp.room_code}
                      </span>
                      <span className="text-xs text-stone-500">
                        {grp.participants.length} members
                      </span>
                    </div>
                    <h3 className="font-extrabold text-stone-900 truncate">
                      {grp.group_name}
                    </h3>
                    <p className="text-xs text-stone-600 truncate">
                      {grp.restaurant_name} • Cart subtotal: <strong>₹{subtotal}</strong>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenGroup(grp.id)}
                    className="shrink-0 px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold cursor-pointer transition-colors"
                  >
                    Open Cart
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Popular Campus Food Choices */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg sm:text-xl font-extrabold text-stone-900">
            Popular Campus Food Choices
          </h2>
          <span className="text-[11px] font-semibold text-stone-500">
            Tap to filter by dish
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {POPULAR_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => onSelectCategory(cat)}
              className="px-4 py-2 rounded-full bg-white border border-stone-200 hover:border-[#FC8019] hover:text-[#FC8019] text-sm font-semibold text-stone-700 transition-colors cursor-pointer"
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {/* Affordable Meals Under Budget */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-stone-900">
              Affordable Meals Under ₹{profile.preferred_budget}
            </h2>
            <p className="text-xs text-stone-500">
              Illustrative demo prices • Before shared delivery & platform fees
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('discover')}
            className="text-xs font-bold text-[#FC8019] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>Explore All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {affordableItems.map(({ restaurant, item }) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onOpenRestaurant(restaurant)}
              className="card-surface card-surface-hover overflow-hidden text-left cursor-pointer flex flex-col"
            >
              <div className="relative h-36 w-full">
                <FoodImage src={item.image_url} alt={item.name} className="w-full h-full" />
                <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-white/95 text-stone-900 text-xs font-extrabold shadow-xs">
                  ₹{item.price}
                </span>
                <span
                  className={`absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md text-[10px] font-bold ${
                    item.is_veg
                      ? 'bg-emerald-600 text-white'
                      : 'bg-red-600 text-white'
                  }`}
                >
                  {item.is_veg ? 'VEG' : 'NON-VEG'}
                </span>
              </div>
              <div className="p-3.5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-stone-900 text-sm line-clamp-1">
                    {item.name}
                  </h3>
                  <p className="text-xs text-stone-500 mt-0.5 line-clamp-1">
                    {restaurant.name}
                  </p>
                </div>
                <div className="mt-2.5 pt-2 border-t border-stone-100 flex items-center justify-between text-[11px] text-stone-500">
                  <span>{restaurant.delivery_time_mins} mins (est.)</span>
                  <span className="font-semibold text-[#FC8019]">View Menu →</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Trending Campus Restaurants */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-stone-900">
              Trending Near {profile.campus_location}
            </h2>
            <p className="text-xs text-stone-500">
              Curated demo restaurants with transparent fee breakdowns
            </p>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {restaurants.slice(0, 3).map((rest) => (
            <div
              key={rest.id}
              onClick={() => onOpenRestaurant(rest)}
              className="card-surface card-surface-hover overflow-hidden cursor-pointer flex flex-col"
            >
              <div className="relative h-44">
                <FoodImage src={rest.image_url} alt={rest.name} className="w-full h-full" />
                {rest.promo_tag && (
                  <span className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-stone-900/85 text-white text-[11px] font-bold">
                    {rest.promo_tag}
                  </span>
                )}
              </div>
              <div className="p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-extrabold text-stone-900 text-base">{rest.name}</h3>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-xs font-bold shrink-0">
                    <Star className="w-3 h-3 fill-emerald-600 text-emerald-600" />
                    {rest.rating}
                  </span>
                </div>
                <p className="text-xs text-stone-500">{rest.cuisine.join(' • ')}</p>
                <div className="flex items-center justify-between text-xs text-stone-600 pt-1">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-stone-400" />
                    {rest.delivery_time_mins} mins • {rest.distance_km} km
                  </span>
                  <span className="font-semibold text-stone-800">
                    ~₹{rest.cost_for_one} for one
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Proposed Student Rewards Teaser */}
      <section className="card-surface p-5 bg-stone-900 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#FC8019]">
            <Award className="w-3.5 h-3.5" />
            <span>Proposed Feature Concept • Not an existing Swiggy benefit</span>
          </div>
          <h3 className="text-lg font-extrabold">
            Campus Circle Squad Streaks & Hostel Challenges
          </h3>
          <p className="text-xs text-stone-300 max-w-2xl">
            Students earn Campus Circle points when 3+ friends coordinate a single group order,
            unlocking proposed fee-waiver milestones and hostel leaderboard challenges.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('impact')}
          className="shrink-0 px-4 py-2.5 rounded-xl bg-[#FC8019] hover:bg-[#E56D0C] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          <Info className="w-4 h-4" />
          <span>View Rewards & Impact</span>
        </button>
      </section>
    </div>
  );
};
