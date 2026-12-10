import React, { useEffect, useState } from 'react';
import {
  Search,
  SlidersHorizontal,
  Star,
  Clock,
  Users,
  AlertCircle,
  Loader2,
  Database,
} from 'lucide-react';
import type { Restaurant } from '../types';
import { api } from '../services/api';
import { FoodImage } from '../components/FoodImage';

interface DiscoverPageProps {
  initialCategory?: string;
  initialBudget?: number;
  onOpenRestaurant: (restaurant: Restaurant) => void;
  onStartGroupOrder: (restaurant: Restaurant) => void;
}

const BUDGET_PRESETS = [
  { label: 'Under ₹50', value: 50 },
  { label: 'Under ₹100', value: 100 },
  { label: 'Under ₹150', value: 150 },
  { label: 'Under ₹200', value: 200 },
  { label: 'All Prices', value: undefined },
];

const CATEGORIES = [
  'All',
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

export const DiscoverPage: React.FC<DiscoverPageProps> = ({
  initialCategory = 'All',
  initialBudget,
  onOpenRestaurant,
  onStartGroupOrder,
}) => {
  const [maxBudget, setMaxBudget] = useState<number | undefined>(initialBudget);
  const [customBudget, setCustomBudget] = useState<string>(
    initialBudget ? String(initialBudget) : ''
  );
  const [vegOnly, setVegOnly] = useState(false);
  const [category, setCategory] = useState(initialCategory);
  const [minRating, setMinRating] = useState<number | undefined>(undefined);
  const [maxDelivery, setMaxDelivery] = useState<number | undefined>(undefined);
  const [search, setSearch] = useState('');

  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [dataSource, setDataSource] = useState<string>('demo_fallback');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setCategory(initialCategory);
  }, [initialCategory]);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await api.listRestaurants({
          max_budget: maxBudget,
          veg_only: vegOnly,
          category,
          min_rating: minRating,
          max_delivery_mins: maxDelivery,
          search: search.trim() || undefined,
        });
        if (!cancelled) {
          setRestaurants(res.restaurants);
          setDataSource(res.data_source);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load restaurants');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    const timer = setTimeout(load, 180);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [maxBudget, vegOnly, category, minRating, maxDelivery, search]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 pb-24 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-stone-900">
            Budget-First Campus Discovery
          </h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Filter by what you can spend today. Estimated fees are shown upfront.
          </p>
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-100 text-xs font-semibold text-stone-700 self-start">
          <Database className="w-3.5 h-3.5 text-[#FC8019]" />
          <span>
            Source: {dataSource === 'mcp_live' ? 'Swiggy MCP Live' : 'Illustrative Demo Catalog'}
          </span>
        </div>
      </div>

      {/* Filters Panel */}
      <div className="card-surface p-4 sm:p-5 space-y-4">
        {/* Search + Veg + Rating + Delivery */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search biryani, dosa, roll, restaurant..."
              className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-[#FC8019] text-sm"
            />
          </div>

          <button
            type="button"
            onClick={() => setVegOnly((v) => !v)}
            className={`px-3.5 py-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors ${
              vegOnly
                ? 'bg-emerald-50 border-emerald-500 text-emerald-700'
                : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-50'
            }`}
          >
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                vegOnly ? 'bg-emerald-600' : 'bg-stone-300'
              }`}
            />
            <span>Pure Veg / Veg Items</span>
          </button>

          <select
            value={minRating ?? ''}
            onChange={(e) =>
              setMinRating(e.target.value ? Number(e.target.value) : undefined)
            }
            className="px-3 py-2.5 rounded-xl border border-stone-200 bg-white text-xs font-bold text-stone-700 focus:outline-none focus:border-[#FC8019]"
          >
            <option value="">Any Rating</option>
            <option value="4.3">Rated 4.3+</option>
            <option value="4.5">Rated 4.5+</option>
          </select>

          <select
            value={maxDelivery ?? ''}
            onChange={(e) =>
              setMaxDelivery(e.target.value ? Number(e.target.value) : undefined)
            }
            className="px-3 py-2.5 rounded-xl border border-stone-200 bg-white text-xs font-bold text-stone-700 focus:outline-none focus:border-[#FC8019]"
          >
            <option value="">Any Delivery Time</option>
            <option value="20">Under 20 mins</option>
            <option value="25">Under 25 mins</option>
          </select>
        </div>

        {/* Budget Chips + Custom Budget */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs font-bold text-stone-500 flex items-center gap-1 mr-1">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Max Item Budget:
          </span>
          {BUDGET_PRESETS.map((preset) => {
            const active = maxBudget === preset.value;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setMaxBudget(preset.value);
                  setCustomBudget(preset.value ? String(preset.value) : '');
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#FC8019] border-[#FC8019] text-white'
                    : 'bg-white border-stone-200 text-stone-700 hover:border-orange-300'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
          <div className="flex items-center gap-1.5 ml-auto">
            <span className="text-xs text-stone-500">Custom ₹</span>
            <input
              type="number"
              min={20}
              max={2000}
              placeholder="e.g. 120"
              value={customBudget}
              onChange={(e) => {
                const val = e.target.value;
                setCustomBudget(val);
                const parsed = Number(val);
                setMaxBudget(parsed >= 20 ? parsed : undefined);
              }}
              className="w-24 px-2.5 py-1.5 rounded-lg border border-stone-200 text-xs font-bold focus:outline-none focus:border-[#FC8019]"
            />
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-1.5 pt-1 border-t border-stone-100">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                category === cat
                  ? 'bg-[#FFF3E8] text-[#FC8019]'
                  : 'text-stone-600 hover:bg-stone-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="card-surface p-12 flex flex-col items-center justify-center text-stone-500 gap-2">
          <Loader2 className="w-6 h-6 animate-spin text-[#FC8019]" />
          <span className="text-sm font-medium">Searching campus restaurants...</span>
        </div>
      ) : error ? (
        <div className="card-surface p-6 bg-red-50 border-red-200 flex items-center gap-3 text-red-700 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      ) : restaurants.length === 0 ? (
        <div className="card-surface p-10 text-center space-y-2">
          <p className="font-bold text-stone-800">No campus options match all active filters.</p>
          <p className="text-xs text-stone-500">
            Try increasing your budget filter or resetting the category.
          </p>
          <button
            type="button"
            onClick={() => {
              setMaxBudget(undefined);
              setCustomBudget('');
              setVegOnly(false);
              setCategory('All');
              setMinRating(undefined);
              setMaxDelivery(undefined);
              setSearch('');
            }}
            className="mt-2 px-4 py-2 rounded-xl bg-[#FC8019] text-white text-xs font-bold cursor-pointer"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {restaurants.map((rest) => {
            const cheapestItem = rest.menu.reduce(
              (min, item) => (item.price < min.price ? item : min),
              rest.menu[0]
            );
            const totalFees = rest.delivery_fee + rest.platform_fee;
            const estSoloPayable = cheapestItem ? cheapestItem.price + totalFees : rest.cost_for_one + totalFees;

            return (
              <div
                key={rest.id}
                className="card-surface card-surface-hover overflow-hidden flex flex-col"
              >
                <div
                  onClick={() => onOpenRestaurant(rest)}
                  className="relative h-44 cursor-pointer"
                >
                  <FoodImage src={rest.image_url} alt={rest.name} className="w-full h-full" />
                  <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-white/95 text-stone-800 text-[11px] font-bold shadow-xs">
                    {rest.menu.length} matching item{rest.menu.length === 1 ? '' : 's'}
                  </span>
                  {rest.is_pure_veg && (
                    <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md bg-emerald-600 text-white text-[10px] font-bold">
                      PURE VEG
                    </span>
                  )}
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <h3
                        onClick={() => onOpenRestaurant(rest)}
                        className="font-extrabold text-stone-900 text-base cursor-pointer hover:text-[#FC8019]"
                      >
                        {rest.name}
                      </h3>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-xs font-bold shrink-0">
                        <Star className="w-3 h-3 fill-emerald-600 text-emerald-600" />
                        {rest.rating}
                      </span>
                    </div>
                    <p className="text-xs text-stone-500">{rest.cuisine.join(' • ')}</p>

                    <div className="flex items-center gap-3 text-xs text-stone-600 pt-0.5">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-stone-400" />
                        {rest.delivery_time_mins} mins (est.)
                      </span>
                      <span>•</span>
                      <span>Min ₹{rest.min_order}</span>
                    </div>

                    {/* Matching Menu Preview */}
                    <div className="pt-2 space-y-1">
                      {rest.menu.slice(0, 2).map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between text-xs bg-stone-50 px-2.5 py-1.5 rounded-lg"
                        >
                          <span className="truncate font-medium text-stone-800 pr-2">
                            {item.name}
                          </span>
                          <span className="font-bold text-stone-900 shrink-0">₹{item.price}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-stone-100 space-y-2.5">
                    <div className="flex items-center justify-between text-[11px] text-stone-500">
                      <span>
                        Fees: ₹{rest.delivery_fee} del + ₹{rest.platform_fee} plat
                      </span>
                      <span className="font-semibold text-stone-700">
                        Solo est. from ₹{estSoloPayable}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenRestaurant(rest)}
                        className="py-2 px-3 rounded-xl border border-stone-200 hover:border-orange-300 text-stone-800 text-xs font-bold cursor-pointer transition-colors"
                      >
                        Full Menu
                      </button>
                      <button
                        type="button"
                        onClick={() => onStartGroupOrder(rest)}
                        className="py-2 px-3 rounded-xl bg-[#FC8019] hover:bg-[#E56D0C] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <Users className="w-3.5 h-3.5" />
                        <span>Group Order</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
