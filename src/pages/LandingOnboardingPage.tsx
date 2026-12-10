import React, { useState } from 'react';
import {
  Sparkles,
  Users,
  Wallet,
  ArrowRight,
  CheckCircle2,
  MapPin,
  GraduationCap,
} from 'lucide-react';
import type { DietaryPreference, StudentProfile } from '../types';

interface LandingOnboardingPageProps {
  initialProfile: StudentProfile | null;
  onCompleteOnboarding: (profile: StudentProfile) => Promise<void>;
  onDemoExplore: () => void;
}

const FOOD_PREF_OPTIONS = [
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

const CAMPUS_PRESETS = [
  { college: 'Christ University (Demo Campus)', zone: 'Koramangala Campus Hub' },
  { college: 'IIT Madras (Demo Campus)', zone: 'Guindy / Adyar Campus Gate' },
  { college: 'DU North Campus (Demo Campus)', zone: 'Kamla Nagar Student Hub' },
  { college: 'MIT Manipal (Demo Campus)', zone: 'Tiger Circle Campus Zone' },
];

export const LandingOnboardingPage: React.FC<LandingOnboardingPageProps> = ({
  initialProfile,
  onCompleteOnboarding,
  onDemoExplore,
}) => {
  const [name, setName] = useState(initialProfile?.name || 'Ananya');
  const [college, setCollege] = useState(
    initialProfile?.college || 'Christ University (Demo Campus)'
  );
  const [campusLocation, setCampusLocation] = useState(
    initialProfile?.campus_location || 'Koramangala Campus Hub'
  );
  const [dietary, setDietary] = useState<DietaryPreference>(
    initialProfile?.dietary_preference || 'both'
  );
  const [budget, setBudget] = useState<number>(initialProfile?.preferred_budget || 150);
  const [selectedPrefs, setSelectedPrefs] = useState<string[]>(
    initialProfile?.food_preferences?.length
      ? initialProfile.food_preferences
      : ['Biryani', 'Dosa', 'Rolls']
  );
  const [saving, setSaving] = useState(false);

  const togglePref = (pref: string) => {
    setSelectedPrefs((prev) =>
      prev.includes(pref) ? prev.filter((p) => p !== pref) : [...prev, pref]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onCompleteOnboarding({
        id: initialProfile?.id || 'student-demo-1',
        name: name.trim() || 'Student',
        college: college.trim() || 'Demo Campus',
        campus_location: campusLocation.trim() || 'Campus Hub',
        dietary_preference: dietary,
        food_preferences: selectedPrefs,
        preferred_budget: budget,
        is_demo: true,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 pb-24">
      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Left Hero */}
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#FFF3E8] text-[#FC8019] text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Swiggy Food for Thought 2.0 • Prototype</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-stone-900 leading-[1.12]">
            Eat together. <br />
            <span className="text-[#FC8019]">Spend smarter.</span> <br />
            Order better.
          </h1>

          <p className="text-stone-600 text-base sm:text-lg leading-relaxed max-w-xl">
            <strong className="text-stone-900">Swiggy Campus Circle</strong> is a
            budget-first group food discovery and ordering experience built for Indian
            college hostels and campuses—turning messy WhatsApp order threads into one
            transparent, budget-aware group cart.
          </p>

          <div className="grid sm:grid-cols-3 gap-3">
            <div className="card-surface p-4">
              <Wallet className="w-5 h-5 text-[#FC8019] mb-2" />
              <div className="font-bold text-sm text-stone-900">Budget-First</div>
              <p className="text-xs text-stone-500 mt-1">
                Filter meals under ₹50, ₹100, or ₹150 with upfront fee visibility.
              </p>
            </div>
            <div className="card-surface p-4">
              <Users className="w-5 h-5 text-[#FC8019] mb-2" />
              <div className="font-bold text-sm text-stone-900">Group Rooms</div>
              <p className="text-xs text-stone-500 mt-1">
                Share a room code so friends add their own picks with personal caps.
              </p>
            </div>
            <div className="card-surface p-4">
              <Sparkles className="w-5 h-5 text-[#FC8019] mb-2" />
              <div className="font-bold text-sm text-stone-900">AI Combo Finder</div>
              <p className="text-xs text-stone-500 mt-1">
                Get group meal combinations grounded in the restaurant catalog.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onDemoExplore}
              className="px-6 py-3 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-bold text-sm flex items-center gap-2 shadow-sm cursor-pointer transition-colors"
            >
              <span>Explore Instantly in Demo Mode</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <span className="text-xs text-stone-500">
              No sign-up or personal data required for judges.
            </span>
          </div>
        </div>

        {/* Right Onboarding Card */}
        <div className="lg:col-span-6">
          <form onSubmit={handleSubmit} className="card-surface p-6 sm:p-7 space-y-5">
            <div className="flex items-center justify-between border-b border-stone-100 pb-4">
              <div>
                <h2 className="text-lg sm:text-xl font-extrabold text-stone-900">
                  Campus Onboarding
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  Personalize your campus budget & food discovery (Demo Profile)
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold">
                30-Sec Setup
              </span>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1.5">
                  Student Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Ananya"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-[#FC8019] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1.5">
                  Preferred Meal Budget (₹)
                </label>
                <input
                  type="number"
                  min={30}
                  max={2000}
                  required
                  value={budget}
                  onChange={(e) => setBudget(Number(e.target.value) || 100)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-[#FC8019] text-sm font-semibold"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1.5">
                Quick Campus Preset
              </label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {CAMPUS_PRESETS.map((preset) => (
                  <button
                    key={preset.college}
                    type="button"
                    onClick={() => {
                      setCollege(preset.college);
                      setCampusLocation(preset.zone);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                      college === preset.college
                        ? 'bg-[#FFF3E8] border-[#FC8019] text-[#FC8019]'
                        : 'bg-stone-50 border-stone-200 text-stone-600 hover:bg-stone-100'
                    }`}
                  >
                    {preset.college.replace(' (Demo Campus)', '')}
                  </button>
                ))}
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div className="relative">
                  <GraduationCap className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    value={college}
                    onChange={(e) => setCollege(e.target.value)}
                    placeholder="College name"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-[#FC8019] text-sm"
                  />
                </div>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    value={campusLocation}
                    onChange={(e) => setCampusLocation(e.target.value)}
                    placeholder="Hostel / Campus gate"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-[#FC8019] text-sm"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1.5">
                Dietary Preference
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'both', label: 'Veg & Non-Veg' },
                    { id: 'veg', label: 'Pure Veg Only' },
                    { id: 'non-veg', label: 'Non-Veg Friendly' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDietary(opt.id)}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                      dietary === opt.id
                        ? 'bg-[#FFF3E8] border-[#FC8019] text-[#FC8019]'
                        : 'bg-white border-stone-200 text-stone-600 hover:bg-stone-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1.5">
                Favorite Campus Foods
              </label>
              <div className="flex flex-wrap gap-2">
                {FOOD_PREF_OPTIONS.map((food) => {
                  const active = selectedPrefs.includes(food);
                  return (
                    <button
                      key={food}
                      type="button"
                      onClick={() => togglePref(food)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer flex items-center gap-1 ${
                        active
                          ? 'bg-[#FC8019] border-[#FC8019] text-white'
                          : 'bg-white border-stone-200 text-stone-700 hover:border-orange-300'
                      }`}
                    >
                      {active && <CheckCircle2 className="w-3 h-3" />}
                      <span>{food}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full py-3 rounded-xl bg-[#FC8019] hover:bg-[#E56D0C] disabled:opacity-60 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm cursor-pointer transition-colors"
            >
              <span>{saving ? 'Saving Campus Profile...' : 'Save & Enter Campus Dashboard'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
