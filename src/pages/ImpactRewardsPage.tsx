import React, { useState } from 'react';
import { Award, TrendingUp, Database, Flame, Trophy, ShieldAlert } from 'lucide-react';
import type { MCPStatus } from '../types';

interface ImpactRewardsPageProps {
  mcpStatus: MCPStatus | null;
}

type ScenarioKey = 'conservative' | 'base' | 'optimistic';

interface CalculatorInputs {
  campuses: number;
  studentsPerCampus: number;
  adoptionPct: number;
  ordersPerMonth: number;
  aov: number;
  contributionPerOrder: number;
  implementationCost: number;
}

const SCENARIO_PRESETS: Record<ScenarioKey, CalculatorInputs> = {
  conservative: {
    campuses: 5,
    studentsPerCampus: 4000,
    adoptionPct: 8,
    ordersPerMonth: 2.0,
    aov: 360,
    contributionPerOrder: 24,
    implementationCost: 1200000,
  },
  base: {
    campuses: 15,
    studentsPerCampus: 5000,
    adoptionPct: 12,
    ordersPerMonth: 2.5,
    aov: 420,
    contributionPerOrder: 28,
    implementationCost: 1800000,
  },
  optimistic: {
    campuses: 35,
    studentsPerCampus: 6000,
    adoptionPct: 18,
    ordersPerMonth: 3.0,
    aov: 480,
    contributionPerOrder: 32,
    implementationCost: 2500000,
  },
};

export const ImpactRewardsPage: React.FC<ImpactRewardsPageProps> = ({ mcpStatus }) => {
  const [scenario, setScenario] = useState<ScenarioKey>('base');
  const [inputs, setInputs] = useState<CalculatorInputs>(SCENARIO_PRESETS.base);

  const applyScenario = (key: ScenarioKey) => {
    setScenario(key);
    setInputs(SCENARIO_PRESETS[key]);
  };

  const monthlyActiveStudents = Math.round(
    inputs.campuses * inputs.studentsPerCampus * (inputs.adoptionPct / 100)
  );
  const monthlyTransactions = Math.round(monthlyActiveStudents * inputs.ordersPerMonth);
  const monthlyGOV = monthlyTransactions * inputs.aov;
  const monthlyContribution = monthlyTransactions * inputs.contributionPerOrder;

  const formatINR = (val: number) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(val);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 pb-24 space-y-8">
      {/* Section 1: Proposed Student Rewards */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl font-extrabold text-stone-900 flex items-center gap-2">
              <Award className="w-6 h-6 text-[#FC8019]" />
              <span>Student Engagement & Rewards (Proposed Concept)</span>
            </h1>
            <p className="text-xs text-stone-500 mt-0.5">
              Proposed loyalty mechanics for Swiggy Campus Circle — not an existing Swiggy program.
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold">
            Proposed Concept Only
          </span>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <div className="card-surface p-5 space-y-2">
            <div className="w-9 h-9 rounded-xl bg-[#FFF3E8] text-[#FC8019] flex items-center justify-center">
              <Flame className="w-5 h-5" />
            </div>
            <h3 className="font-extrabold text-stone-900 text-sm">
              Campus Circle Points (Illustrative)
            </h3>
            <p className="text-xs text-stone-600 leading-relaxed">
              Students earn proposed Circle Points each time they host or join a 3+ person group order, encouraging coordinated hostel meals over fragmented solo orders.
            </p>
          </div>

          <div className="card-surface p-5 space-y-2">
            <div className="w-9 h-9 rounded-xl bg-[#FFF3E8] text-[#FC8019] flex items-center justify-center">
              <Trophy className="w-5 h-5" />
            </div>
            <h3 className="font-extrabold text-stone-900 text-sm">
              Hostel Block Challenges
            </h3>
            <p className="text-xs text-stone-600 leading-relaxed">
              Weekly campus milestones (e.g., Exam Week Midnight Fuel or Club Event Combos) unlock proposed restaurant-funded snack add-ons.
            </p>
          </div>

          <div className="card-surface p-5 space-y-2">
            <div className="w-9 h-9 rounded-xl bg-[#FFF3E8] text-[#FC8019] flex items-center justify-center">
              <Award className="w-5 h-5" />
            </div>
            <h3 className="font-extrabold text-stone-900 text-sm">
              Repeat Group Retention
            </h3>
            <p className="text-xs text-stone-600 leading-relaxed">
              Designed to convert occasional solo student buyers into habitual weekly group coordinators with transparent per-person cost savings.
            </p>
          </div>
        </div>
      </section>

      {/* Section 2: Business Impact Calculator */}
      <section className="card-surface p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-4">
          <div>
            <h2 className="text-xl font-extrabold text-stone-900 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#FC8019]" />
              <span>Business Impact Calculator</span>
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Interactive model with editable assumptions. All outputs are illustrative projections, not actual Swiggy financial data.
            </p>
          </div>

          <div className="flex items-center gap-1.5 bg-stone-100 p-1 rounded-xl self-start">
            {(['conservative', 'base', 'optimistic'] as const).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => applyScenario(key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize cursor-pointer transition-colors ${
                  scenario === key
                    ? 'bg-white text-[#FC8019] shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {key}
              </button>
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-6">
          {/* Inputs */}
          <div className="lg:col-span-7 grid sm:grid-cols-2 gap-4">
            {(
              [
                { key: 'campuses', label: 'Participating Campuses', step: 1 },
                { key: 'studentsPerCampus', label: 'Students per Campus', step: 500 },
                { key: 'adoptionPct', label: 'Monthly Active Adoption (%)', step: 1 },
                { key: 'ordersPerMonth', label: 'Group Orders / Active Student / Mo', step: 0.5 },
                { key: 'aov', label: 'Projected Group AOV (₹)', step: 20 },
                { key: 'contributionPerOrder', label: 'Est. Contribution / Order (₹)', step: 2 },
                { key: 'implementationCost', label: 'Est. Pilot Implementation Cost (₹)', step: 100000 },
              ] as const
            ).map((field) => (
              <div key={field.key}>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  {field.label}
                </label>
                <input
                  type="number"
                  step={field.step}
                  value={inputs[field.key]}
                  onChange={(e) =>
                    setInputs((prev) => ({
                      ...prev,
                      [field.key]: Math.max(0, Number(e.target.value) || 0),
                    }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm font-bold focus:outline-none focus:border-[#FC8019]"
                />
              </div>
            ))}
          </div>

          {/* Outputs */}
          <div className="lg:col-span-5 bg-stone-900 text-white rounded-2xl p-5 space-y-4">
            <div className="text-xs font-bold uppercase tracking-wider text-[#FC8019]">
              Projected Monthly Outcomes ({scenario})
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-white/10">
                <div className="text-[11px] text-stone-300">Monthly Active Students</div>
                <div className="text-lg font-extrabold mt-0.5">
                  {monthlyActiveStudents.toLocaleString('en-IN')}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-white/10">
                <div className="text-[11px] text-stone-300">Monthly Transactions</div>
                <div className="text-lg font-extrabold mt-0.5">
                  {monthlyTransactions.toLocaleString('en-IN')}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-white/10 col-span-2">
                <div className="text-[11px] text-stone-300">Projected Monthly Gross Order Value (GOV)</div>
                <div className="text-2xl font-extrabold text-[#FC8019] mt-0.5">
                  {formatINR(monthlyGOV)}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-white/10">
                <div className="text-[11px] text-stone-300">Contribution (Pre-Fixed Cost)</div>
                <div className="text-base font-extrabold mt-0.5">
                  {formatINR(monthlyContribution)} / mo
                </div>
              </div>
              <div className="p-3 rounded-xl bg-white/10">
                <div className="text-[11px] text-stone-300">Est. Pilot Cost</div>
                <div className="text-base font-extrabold mt-0.5">
                  {formatINR(inputs.implementationCost)}
                </div>
              </div>
            </div>

            <div className="text-[11px] text-stone-300 flex items-start gap-2 pt-1">
              <ShieldAlert className="w-4 h-4 text-[#FC8019] shrink-0 mt-0.5" />
              <span>
                Projections only. Operational fulfilment efficiencies must be validated with Swiggy&apos;s delivery network during a controlled campus pilot.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Swiggy MCP Integration Status */}
      <section className="card-surface p-5 sm:p-6 space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 className="text-lg font-extrabold text-stone-900 flex items-center gap-2">
            <Database className="w-5 h-5 text-[#FC8019]" />
            <span>Swiggy MCP Integration Status</span>
          </h2>
          <span
            className={`px-3 py-1 rounded-full text-xs font-bold ${
              mcpStatus?.configured
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-stone-100 text-stone-700'
            }`}
          >
            {mcpStatus?.active_mode === 'mcp_live' ? 'MCP Live Connected' : 'Demo Fallback Mode'}
          </span>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-stone-50 border border-stone-200">
            <div className="text-stone-500">Official Endpoint</div>
            <div className="font-bold text-stone-900 mt-0.5 break-all">
              {mcpStatus?.endpoint || 'https://mcp.swiggy.com/food'}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-stone-50 border border-stone-200">
            <div className="text-stone-500">Protocol</div>
            <div className="font-bold text-stone-900 mt-0.5">
              {mcpStatus?.protocol || 'JSON-RPC 2.0 over Streamable HTTP'}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-stone-50 border border-stone-200">
            <div className="text-stone-500">Auth Scheme</div>
            <div className="font-bold text-stone-900 mt-0.5">
              {mcpStatus?.auth_scheme || 'OAuth 2.1 PKCE (Bearer token)'}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-stone-50 border border-stone-200">
            <div className="text-stone-500">Adapter Tools</div>
            <div className="font-bold text-stone-900 mt-0.5">
              {mcpStatus?.supported_tools?.join(', ') || 'search_restaurants, get_restaurant_menu'}
            </div>
          </div>
        </div>

        <p className="text-xs text-stone-600">
          {mcpStatus?.note ||
            'SWIGGY_MCP_TOKEN is not configured in this environment. The adapter cleanly serves curated demo data and never misrepresents mock items as live Swiggy availability.'}
        </p>
      </section>
    </div>
  );
};
