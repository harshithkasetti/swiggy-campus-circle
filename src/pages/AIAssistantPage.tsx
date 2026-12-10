import React, { useState } from 'react';
import { Sparkles, Send, Users, Bot, Info, Loader2 } from 'lucide-react';
import type { AIQueryResponse, DietaryPreference, Restaurant } from '../types';
import { api } from '../services/api';

interface AIAssistantPageProps {
  restaurants: Restaurant[];
  defaultBudget: number;
  defaultDietary: DietaryPreference;
  onStartGroupOrder: (restaurant: Restaurant) => void;
}

const SAMPLE_PROMPTS = [
  'What can I eat under ₹100?',
  'Suggest food for 5 friends with a total budget of ₹600',
  'Find vegetarian options under ₹120',
  'Which combination of dishes gives us the best value?',
];

export const AIAssistantPage: React.FC<AIAssistantPageProps> = ({
  restaurants,
  defaultBudget,
  defaultDietary,
  onStartGroupOrder,
}) => {
  const [query, setQuery] = useState('');
  const [dietary, setDietary] = useState<DietaryPreference>(defaultDietary);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AIQueryResponse | null>(null);

  const runQuery = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed) return;
    setQuery(trimmed);
    setLoading(true);
    setError(null);
    try {
      const res = await api.askAI({
        query: trimmed,
        dietary_preference: dietary,
      });
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to get recommendation');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runQuery(query);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 pb-24 space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-extrabold text-stone-900 flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-[#FC8019]" />
          <span>Campus AI Food Assistant</span>
        </h1>
        <p className="text-xs text-stone-500">
          Ask for solo meals under your budget or group combinations. Grounded strictly in the available campus menu catalog.
        </p>
      </div>

      {/* Prompt Chips */}
      <div className="flex flex-wrap gap-2">
        {SAMPLE_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => runQuery(prompt)}
            className="px-3.5 py-2 rounded-full bg-white border border-stone-200 hover:border-[#FC8019] hover:text-[#FC8019] text-xs font-semibold text-stone-700 cursor-pointer transition-colors"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Query Form */}
      <form onSubmit={handleSubmit} className="card-surface p-4 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`e.g. Suggest vegetarian meals under ₹${defaultBudget}...`}
            className="flex-1 px-4 py-3 rounded-xl border border-stone-200 focus:outline-none focus:border-[#FC8019] text-sm"
          />
          <select
            value={dietary}
            onChange={(e) => setDietary(e.target.value as DietaryPreference)}
            className="px-3.5 py-3 rounded-xl border border-stone-200 bg-white text-xs font-bold text-stone-700 focus:outline-none focus:border-[#FC8019]"
          >
            <option value="both">Veg & Non-Veg</option>
            <option value="veg">Veg Only</option>
            <option value="non-veg">Non-Veg Friendly</option>
          </select>
          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="px-5 py-3 rounded-xl bg-[#FC8019] hover:bg-[#E56D0C] disabled:opacity-50 text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            <span>Ask</span>
          </button>
        </div>
      </form>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
          {error}
        </div>
      )}

      {/* Result Card */}
      {result && (
        <div className="card-surface p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-[#FFF3E8] text-[#FC8019] flex items-center justify-center">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-extrabold text-stone-900">
                  {result.model_label}
                </div>
                <div className="text-[11px] text-stone-500">
                  Mode: {result.mode === 'llm_connected' ? 'Live LLM' : 'Deterministic Fallback Engine'}
                </div>
              </div>
            </div>

            {result.total_estimated_cost !== null && result.total_estimated_cost !== undefined && (
              <div className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-extrabold">
                Est. Food Cost: ₹{result.total_estimated_cost}
                {result.per_person_cost ? ` (₹${result.per_person_cost}/person)` : ''}
              </div>
            )}
          </div>

          <p className="text-sm sm:text-base text-stone-800 font-medium leading-relaxed">
            {result.answer}
          </p>

          {result.recommendations.length > 0 && (
            <div className="grid sm:grid-cols-2 gap-3">
              {result.recommendations.map((rec) => {
                const restObj = restaurants.find((r) => r.id === rec.restaurant_id);
                return (
                  <div
                    key={`${rec.menu_item_id}-${rec.restaurant_id}`}
                    className="p-3.5 rounded-xl border border-stone-200 bg-stone-50/70 flex flex-col justify-between gap-2.5"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`w-3 h-3 rounded-sm border flex items-center justify-center shrink-0 ${
                              rec.is_veg ? 'border-emerald-600' : 'border-red-600'
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                rec.is_veg ? 'bg-emerald-600' : 'bg-red-600'
                              }`}
                            />
                          </span>
                          <span className="font-bold text-stone-900 text-sm">
                            {rec.item_name}
                          </span>
                        </div>
                        <span className="font-extrabold text-stone-900 text-sm shrink-0">
                          ₹{rec.price}
                        </span>
                      </div>
                      <p className="text-xs text-stone-500 mt-0.5">{rec.restaurant_name}</p>
                      <p className="text-[11px] text-emerald-700 font-semibold mt-1">
                        {rec.reason}
                      </p>
                    </div>

                    {restObj && (
                      <button
                        type="button"
                        onClick={() => onStartGroupOrder(restObj)}
                        className="w-full py-2 rounded-lg bg-white border border-stone-200 hover:border-[#FC8019] hover:text-[#FC8019] text-xs font-bold text-stone-700 flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <Users className="w-3.5 h-3.5" />
                        <span>Order with Group from Here</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          <div className="p-3 rounded-xl bg-stone-100 text-[11px] text-stone-600 flex items-start gap-2">
            <Info className="w-4 h-4 text-stone-500 shrink-0 mt-0.5" />
            <span>{result.disclaimer}</span>
          </div>
        </div>
      )}
    </div>
  );
};
