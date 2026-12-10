import React from 'react';
import { X, Star, Clock, Users, IndianRupee, ShieldAlert } from 'lucide-react';
import type { Restaurant } from '../types';
import { FoodImage } from './FoodImage';

interface RestaurantMenuModalProps {
  restaurant: Restaurant | null;
  personalBudget?: number;
  onClose: () => void;
  onStartGroupOrder: (restaurant: Restaurant) => void;
}

export const RestaurantMenuModal: React.FC<RestaurantMenuModalProps> = ({
  restaurant,
  personalBudget = 150,
  onClose,
  onStartGroupOrder,
}) => {
  if (!restaurant) return null;

  const fixedFees = restaurant.delivery_fee + restaurant.platform_fee;

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-2xl max-h-[90vh] rounded-t-2xl sm:rounded-2xl shadow-xl flex flex-col overflow-hidden">
        <div className="relative h-44 sm:h-52 shrink-0">
          <FoodImage
            src={restaurant.image_url}
            alt={restaurant.name}
            className="w-full h-full"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-stone-800 flex items-center justify-center shadow cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="absolute bottom-3 left-4 right-4 text-white">
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2 py-0.5 rounded-md bg-white/20 backdrop-blur text-[11px] font-semibold uppercase tracking-wide">
                {restaurant.data_source === 'mcp_live' ? 'Swiggy MCP Live' : 'Illustrative Demo Menu'}
              </span>
              {restaurant.is_pure_veg && (
                <span className="px-2 py-0.5 rounded-md bg-emerald-600 text-[11px] font-semibold">
                  Pure Veg
                </span>
              )}
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold">{restaurant.name}</h2>
            <div className="flex flex-wrap items-center gap-3 text-xs text-stone-200 mt-1">
              <span className="flex items-center gap-1 font-semibold text-white">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                {restaurant.rating}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {restaurant.delivery_time_mins} mins (est.)
              </span>
              <span>Min order ₹{restaurant.min_order}</span>
              <span>
                Fees: ₹{restaurant.delivery_fee} delivery + ₹{restaurant.platform_fee} platform
              </span>
            </div>
          </div>
        </div>

        <div className="px-4 py-2.5 bg-orange-50 border-b border-orange-100 flex items-center justify-between gap-2 text-xs text-stone-700">
          <div className="flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 text-[#FC8019] shrink-0" />
            <span>
              Prices & delivery times are illustrative demo estimates. Sharing delivery across 3+ friends drops fees to ~₹{Math.round(fixedFees / 3)}/person.
            </span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {restaurant.menu.map((item) => {
            const soloPayable = item.price + fixedFees;
            const withinBudget = item.price <= personalBudget;
            return (
              <div
                key={item.id}
                className="flex gap-3 p-3 rounded-xl border border-stone-200 hover:border-orange-200 transition-colors"
              >
                <FoodImage
                  src={item.image_url}
                  alt={item.name}
                  className="w-20 h-20 rounded-xl shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`w-3.5 h-3.5 rounded-sm border flex items-center justify-center shrink-0 ${
                          item.is_veg ? 'border-emerald-600' : 'border-red-600'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            item.is_veg ? 'bg-emerald-600' : 'bg-red-600'
                          }`}
                        />
                      </span>
                      <h3 className="font-bold text-stone-900 text-sm sm:text-base truncate">
                        {item.name}
                      </h3>
                    </div>
                    <span className="font-extrabold text-stone-900 text-sm shrink-0">
                      ₹{item.price}
                    </span>
                  </div>
                  <p className="text-xs text-stone-500 mt-1 line-clamp-2">{item.description}</p>
                  <div className="flex flex-wrap items-center gap-2 mt-2 text-[11px]">
                    <span
                      className={`px-2 py-0.5 rounded-full font-semibold ${
                        withinBudget
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {withinBudget
                        ? `Fits ₹${personalBudget} budget`
                        : `₹${item.price - personalBudget} over ₹${personalBudget} budget`}
                    </span>
                    <span className="text-stone-500 flex items-center gap-0.5">
                      <IndianRupee className="w-3 h-3" />
                      Solo payable est: ₹{soloPayable} (incl. ₹{fixedFees} fees)
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="p-4 border-t border-stone-200 bg-stone-50 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs text-stone-600">
            Ready to coordinate with friends? Start a group room for{' '}
            <strong className="text-stone-900">{restaurant.name}</strong>.
          </div>
          <button
            type="button"
            onClick={() => onStartGroupOrder(restaurant)}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#FC8019] hover:bg-[#E56D0C] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm cursor-pointer transition-colors"
          >
            <Users className="w-4 h-4" />
            <span>Create Group Order Here</span>
          </button>
        </div>
      </div>
    </div>
  );
};
