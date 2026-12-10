import React, { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Minus,
  Trash2,
  Copy,
  Check,
  Clock,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  LogIn,
  Sparkles,
  Receipt,
} from 'lucide-react';
import type { GroupOrder, Restaurant, StudentProfile } from '../types';
import { api } from '../services/api';
import { FoodImage } from '../components/FoodImage';

interface GroupOrderPageProps {
  profile: StudentProfile;
  restaurants: Restaurant[];
  groups: GroupOrder[];
  selectedGroupId: string | null;
  preselectedRestaurantId?: string | null;
  onSelectGroup: (groupId: string) => void;
  onRefreshGroups: () => Promise<void>;
}

export const GroupOrderPage: React.FC<GroupOrderPageProps> = ({
  profile,
  restaurants,
  groups,
  selectedGroupId,
  preselectedRestaurantId,
  onSelectGroup,
  onRefreshGroups,
}) => {
  const [mode, setMode] = useState<'workspace' | 'create' | 'join'>(
    preselectedRestaurantId ? 'create' : 'workspace'
  );
  const [activeParticipantId, setActiveParticipantId] = useState<string>('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Create form state
  const [groupName, setGroupName] = useState('Late Night Hostel Cravings');
  const [restaurantId, setRestaurantId] = useState(
    preselectedRestaurantId || restaurants[0]?.id || ''
  );
  const [deadlineMins, setDeadlineMins] = useState(20);
  const [hostBudget, setHostBudget] = useState<number>(profile.preferred_budget || 150);
  const [groupBudgetCap, setGroupBudgetCap] = useState<string>('600');
  const [simulateFriends, setSimulateFriends] = useState(true);

  // Join form state
  const [joinCode, setJoinCode] = useState('CC-HOST');
  const [joinName, setJoinName] = useState(profile.name || 'Student');
  const [joinBudget, setJoinBudget] = useState<number>(profile.preferred_budget || 150);

  useEffect(() => {
    if (preselectedRestaurantId) {
      setRestaurantId(preselectedRestaurantId);
      setMode('create');
    }
  }, [preselectedRestaurantId]);

  useEffect(() => {
    if (!restaurantId && restaurants[0]) {
      setRestaurantId(restaurants[0].id);
    }
  }, [restaurants, restaurantId]);

  const activeGroup = useMemo(
    () => groups.find((g) => g.id === selectedGroupId) || groups[0] || null,
    [groups, selectedGroupId]
  );

  useEffect(() => {
    if (activeGroup && activeGroup.participants.length > 0) {
      const stillExists = activeGroup.participants.some((p) => p.id === activeParticipantId);
      if (!stillExists) {
        setActiveParticipantId(activeGroup.participants[0].id);
      }
    }
  }, [activeGroup, activeParticipantId]);

  const groupRestaurant = useMemo(
    () => restaurants.find((r) => r.id === activeGroup?.restaurant_id) || null,
    [restaurants, activeGroup]
  );

  const activeParticipant = useMemo(
    () =>
      activeGroup?.participants.find((p) => p.id === activeParticipantId) ||
      activeGroup?.participants[0] ||
      null,
    [activeGroup, activeParticipantId]
  );

  const handleCopyInvite = (code: string) => {
    const text = `Join my Swiggy Campus Circle group order! Room Code: ${code}`;
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1800);
  };

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError(null);
    setSubmitting(true);
    try {
      const cap = groupBudgetCap.trim() ? Number(groupBudgetCap) : null;
      const created = await api.createGroup({
        group_name: groupName.trim() || 'Campus Group Order',
        restaurant_id: restaurantId,
        host_name: profile.name,
        host_budget: hostBudget,
        group_budget_cap: cap && cap > 0 ? cap : null,
        deadline_minutes: deadlineMins,
        campus_zone: profile.campus_location,
        simulate_friends: simulateFriends,
      });
      await onRefreshGroups();
      onSelectGroup(created.id);
      setActiveParticipantId(created.participants[0]?.id || '');
      setMode('workspace');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to create group');
    } finally {
      setSubmitting(false);
    }
  };

  const handleJoinGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError(null);
    setSubmitting(true);
    try {
      const joined = await api.joinGroup({
        room_code: joinCode.trim().toUpperCase(),
        participant_name: joinName.trim() || profile.name,
        personal_budget: joinBudget,
      });
      await onRefreshGroups();
      onSelectGroup(joined.id);
      const newest = joined.participants[joined.participants.length - 1];
      if (newest) setActiveParticipantId(newest.id);
      setMode('workspace');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to join group');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateQty = async (menuItemId: string, nextQty: number) => {
    if (!activeGroup || !activeParticipant) return;
    setActionError(null);
    try {
      await api.updateGroupCart(activeGroup.id, {
        participant_id: activeParticipant.id,
        menu_item_id: menuItemId,
        quantity: Math.max(0, nextQty),
      });
      await onRefreshGroups();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not update cart');
    }
  };

  const handleConfirmDemoOrder = async () => {
    if (!activeGroup) return;
    setActionError(null);
    setSubmitting(true);
    try {
      await api.confirmDemoOrder(activeGroup.id);
      await onRefreshGroups();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not confirm demo order');
    } finally {
      setSubmitting(false);
    }
  };

  // Calculations for active group
  const groupSubtotal = activeGroup
    ? activeGroup.participants.reduce(
        (sum, p) => sum + p.items.reduce((s, i) => s + i.price * i.quantity, 0),
        0
      )
    : 0;
  const totalFees = activeGroup ? activeGroup.delivery_fee + activeGroup.platform_fee : 0;
  const estimatedGrandTotal = groupSubtotal > 0 ? groupSubtotal + totalFees : 0;
  const participantCount = activeGroup?.participants.length || 1;
  const sharedFeePerPerson = Math.round(totalFees / participantCount);

  const personalSubtotal = activeParticipant
    ? activeParticipant.items.reduce((s, i) => s + i.price * i.quantity, 0)
    : 0;
  const personalBudget = activeParticipant?.personal_budget || profile.preferred_budget;
  const personalRemaining = personalBudget - personalSubtotal;
  const personalPct = Math.min(100, Math.round((personalSubtotal / Math.max(personalBudget, 1)) * 100));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 pb-24 space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-stone-900">
            Campus Circle Group Ordering
          </h1>
          <p className="text-xs text-stone-500">
            Coordinate one restaurant order, track individual budgets, and split fees transparently.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setActionError(null);
              setMode('workspace');
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
              mode === 'workspace'
                ? 'bg-stone-900 border-stone-900 text-white'
                : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-50'
            }`}
          >
            Active Room
          </button>
          <button
            type="button"
            onClick={() => {
              setActionError(null);
              setMode('create');
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
              mode === 'create'
                ? 'bg-[#FC8019] text-white'
                : 'bg-[#FFF3E8] text-[#FC8019] hover:bg-orange-100'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Room</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActionError(null);
              setMode('join');
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border cursor-pointer transition-colors ${
              mode === 'join'
                ? 'bg-[#FC8019] border-[#FC8019] text-white'
                : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-50'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Join via Code</span>
          </button>
        </div>
      </div>

      {actionError && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {/* CREATE GROUP MODAL / VIEW */}
      {mode === 'create' && (
        <form onSubmit={handleCreateGroup} className="card-surface p-6 max-w-2xl space-y-5">
          <div>
            <h2 className="text-lg font-extrabold text-stone-900">Create a Group Order Room</h2>
            <p className="text-xs text-stone-500">
              Generate a shareable room code so friends can add their own dishes.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">Group Name</label>
              <input
                type="text"
                required
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:border-[#FC8019]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Select Restaurant
              </label>
              <select
                value={restaurantId}
                onChange={(e) => setRestaurantId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-sm focus:outline-none focus:border-[#FC8019]"
              >
                {restaurants.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} (~₹{r.cost_for_one}/person)
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Join Deadline (mins)
              </label>
              <input
                type="number"
                min={5}
                max={120}
                value={deadlineMins}
                onChange={(e) => setDeadlineMins(Number(e.target.value) || 20)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:border-[#FC8019]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Your Personal Budget (₹)
              </label>
              <input
                type="number"
                min={30}
                max={5000}
                value={hostBudget}
                onChange={(e) => setHostBudget(Number(e.target.value) || 150)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:border-[#FC8019]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Group Budget Cap (₹, optional)
              </label>
              <input
                type="number"
                min={50}
                max={20000}
                placeholder="e.g. 600"
                value={groupBudgetCap}
                onChange={(e) => setGroupBudgetCap(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:border-[#FC8019]"
              />
            </div>
          </div>

          <label className="flex items-center gap-2.5 p-3 rounded-xl bg-orange-50 border border-orange-100 cursor-pointer">
            <input
              type="checkbox"
              checked={simulateFriends}
              onChange={(e) => setSimulateFriends(e.target.checked)}
              className="accent-[#FC8019] w-4 h-4"
            />
            <span className="text-xs text-stone-700">
              <strong>Demo Mode:</strong> Automatically simulate 2 friends (Kabir & Meera) joining with sample items so you can test the shared cart right away.
            </span>
          </label>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 rounded-xl bg-[#FC8019] hover:bg-[#E56D0C] text-white font-bold text-sm cursor-pointer transition-colors"
            >
              {submitting ? 'Creating Room...' : 'Generate Room Code & Open Cart'}
            </button>
            <button
              type="button"
              onClick={() => setMode('workspace')}
              className="px-4 py-2.5 rounded-xl border border-stone-200 text-stone-600 text-sm font-semibold cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* JOIN GROUP VIEW */}
      {mode === 'join' && (
        <form onSubmit={handleJoinGroup} className="card-surface p-6 max-w-lg space-y-4">
          <div>
            <h2 className="text-lg font-extrabold text-stone-900">Join a Friend&apos;s Group Order</h2>
            <p className="text-xs text-stone-500">
              Try <code className="px-1.5 py-0.5 bg-stone-100 rounded font-bold">CC-HOST</code> for the pre-seeded Hostel Block 4 room.
            </p>
          </div>
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">Room Code</label>
            <input
              type="text"
              required
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              placeholder="e.g. CC-HOST"
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm font-bold uppercase tracking-wider focus:outline-none focus:border-[#FC8019]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">Your Name</label>
              <input
                type="text"
                required
                value={joinName}
                onChange={(e) => setJoinName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:border-[#FC8019]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Personal Budget (₹)
              </label>
              <input
                type="number"
                min={30}
                max={5000}
                value={joinBudget}
                onChange={(e) => setJoinBudget(Number(e.target.value) || 150)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:border-[#FC8019]"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 rounded-xl bg-[#FC8019] hover:bg-[#E56D0C] text-white font-bold text-sm cursor-pointer"
          >
            {submitting ? 'Joining...' : 'Join Group Room'}
          </button>
        </form>
      )}

      {/* WORKSPACE VIEW */}
      {mode === 'workspace' && activeGroup && (
        <>
          {/* Room Switcher */}
          {groups.length > 1 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-stone-500">Switch Room:</span>
              {groups.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => onSelectGroup(g.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
                    g.id === activeGroup.id
                      ? 'bg-[#FFF3E8] border-[#FC8019] text-[#FC8019]'
                      : 'bg-white border-stone-200 text-stone-600 hover:bg-stone-50'
                  }`}
                >
                  {g.room_code} • {g.group_name}
                  {g.status === 'demo_confirmed' && ' (Confirmed)'}
                </button>
              ))}
            </div>
          )}

          {/* Confirmed Order Banner (Feature 8) */}
          {activeGroup.status === 'demo_confirmed' && (
            <div className="card-surface p-6 bg-emerald-50 border-emerald-200 space-y-3">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                      Simulated Demo Order Confirmed
                    </span>
                    <h2 className="text-xl font-extrabold text-stone-900">
                      Order ID: {activeGroup.demo_order_id}
                    </h2>
                    <p className="text-xs text-stone-600">
                      {activeGroup.restaurant_name} • {activeGroup.participants.length} participants • Estimated Total ₹{estimatedGrandTotal}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMode('create')}
                  className="px-4 py-2 rounded-xl bg-stone-900 text-white text-xs font-bold cursor-pointer"
                >
                  Start Another Demo Order
                </button>
              </div>
              <p className="text-xs text-emerald-800 bg-white/70 px-3 py-2 rounded-lg border border-emerald-200">
                Prototype Notice: This is a simulated confirmation for demonstration purposes. No real Swiggy order or payment transaction was executed.
              </p>
            </div>
          )}

          {/* Room Header */}
          <div className="card-surface p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-[#FC8019] text-white text-xs font-extrabold tracking-wider">
                  {activeGroup.room_code}
                </span>
                <span className="text-xs font-semibold text-stone-500 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {activeGroup.deadline_minutes}m window
                </span>
                {activeGroup.group_budget_cap && (
                  <span className="px-2 py-0.5 rounded-md bg-stone-100 text-stone-700 text-xs font-bold">
                    Group Cap: ₹{activeGroup.group_budget_cap}
                  </span>
                )}
              </div>
              <h2 className="text-xl font-extrabold text-stone-900">
                {activeGroup.group_name}
              </h2>
              <p className="text-xs text-stone-600">
                Ordering from <strong>{activeGroup.restaurant_name}</strong> • {activeGroup.campus_zone}
              </p>
            </div>

            <button
              type="button"
              onClick={() => handleCopyInvite(activeGroup.room_code)}
              className="px-4 py-2.5 rounded-xl border border-stone-200 hover:border-[#FC8019] bg-white text-xs font-bold text-stone-800 flex items-center gap-2 self-start cursor-pointer transition-colors"
            >
              {copiedCode ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span>Invite Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-[#FC8019]" />
                  <span>Copy Invite ({activeGroup.room_code})</span>
                </>
              )}
            </button>
          </div>

          {/* Main 2-Column Workspace: Left = Individual Selection, Right = Smart Group Cart */}
          <div className="grid lg:grid-cols-12 gap-6 items-start">
            {/* Left 7 Cols: Participant Switcher + Budget Progress + Menu */}
            <div className="lg:col-span-7 space-y-5">
              {/* Participant Switcher */}
              <div className="card-surface p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-stone-500 uppercase tracking-wide">
                    Ordering As (Switch Participant in Demo)
                  </span>
                  <span className="text-xs text-stone-500">
                    {activeGroup.participants.length} joined
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {activeGroup.participants.map((p) => {
                    const isCurrent = p.id === activeParticipant?.id;
                    const sub = p.items.reduce((s, i) => s + i.price * i.quantity, 0);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setActiveParticipantId(p.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
                          isCurrent
                            ? 'bg-[#FFF3E8] border-[#FC8019] text-[#FC8019]'
                            : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-50'
                        }`}
                      >
                        {p.name} (₹{sub})
                      </button>
                    );
                  })}
                </div>

                {/* Personal Budget Progress Indicator (Feature 5) */}
                {activeParticipant && (
                  <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200/80 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-stone-800">
                        {activeParticipant.name}&apos;s Budget: ₹{personalBudget}
                      </span>
                      <span className="font-semibold text-stone-700">
                        Selected: ₹{personalSubtotal} •{' '}
                        <span
                          className={
                            personalRemaining >= 0
                              ? 'text-emerald-700 font-bold'
                              : 'text-red-600 font-bold'
                          }
                        >
                          {personalRemaining >= 0
                            ? `Remaining: ₹${personalRemaining}`
                            : `Over by ₹${Math.abs(personalRemaining)}`}
                        </span>
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-stone-200 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          personalRemaining < 0
                            ? 'bg-red-500'
                            : personalPct > 85
                            ? 'bg-amber-500'
                            : 'bg-emerald-500'
                        }`}
                        style={{ width: `${personalPct}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Restaurant Menu for Individual Selection */}
              <div className="card-surface p-4 sm:p-5 space-y-3">
                <h3 className="font-extrabold text-stone-900 text-base">
                  Add Items from {activeGroup.restaurant_name}
                </h3>
                <div className="space-y-3">
                  {groupRestaurant?.menu.map((item) => {
                    const existing = activeParticipant?.items.find(
                      (i) => i.menu_item_id === item.id
                    );
                    const qty = existing?.quantity || 0;
                    const disabled = activeGroup.status === 'demo_confirmed';

                    return (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 p-3 rounded-xl border border-stone-200"
                      >
                        <FoodImage
                          src={item.image_url}
                          alt={item.name}
                          className="w-16 h-16 rounded-xl shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`w-3 h-3 rounded-sm border flex items-center justify-center shrink-0 ${
                                item.is_veg ? 'border-emerald-600' : 'border-red-600'
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  item.is_veg ? 'bg-emerald-600' : 'bg-red-600'
                                }`}
                              />
                            </span>
                            <h4 className="font-bold text-stone-900 text-sm truncate">
                              {item.name}
                            </h4>
                          </div>
                          <p className="text-xs text-stone-500 line-clamp-1 mt-0.5">
                            {item.description}
                          </p>
                          <div className="text-xs font-extrabold text-stone-900 mt-1">
                            ₹{item.price}
                          </div>
                        </div>

                        <div className="shrink-0">
                          {qty === 0 ? (
                            <button
                              type="button"
                              disabled={disabled}
                              onClick={() => handleUpdateQty(item.id, 1)}
                              className="px-3.5 py-1.5 rounded-xl bg-[#FFF3E8] hover:bg-[#FC8019] hover:text-white text-[#FC8019] disabled:opacity-40 font-bold text-xs cursor-pointer transition-colors"
                            >
                              + Add
                            </button>
                          ) : (
                            <div className="flex items-center gap-1.5 bg-[#FC8019] text-white rounded-xl px-2 py-1">
                              <button
                                type="button"
                                disabled={disabled}
                                onClick={() => handleUpdateQty(item.id, qty - 1)}
                                aria-label="Decrease quantity"
                                className="p-0.5 hover:bg-white/20 rounded cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="text-xs font-extrabold min-w-[18px] text-center">
                                {qty}
                              </span>
                              <button
                                type="button"
                                disabled={disabled}
                                onClick={() => handleUpdateQty(item.id, qty + 1)}
                                aria-label="Increase quantity"
                                className="p-0.5 hover:bg-white/20 rounded cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right 5 Cols: Smart Group Cart & Checkout Simulation (Feature 6 & 8) */}
            <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-20">
              <div className="card-surface p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                  <div className="flex items-center gap-2">
                    <Receipt className="w-5 h-5 text-[#FC8019]" />
                    <h3 className="font-extrabold text-stone-900">Smart Group Cart</h3>
                  </div>
                  <span className="text-xs font-bold text-stone-500">
                    {activeGroup.participants.length} members
                  </span>
                </div>

                {/* Member Breakdown */}
                <div className="space-y-3 max-h-[320px] overflow-y-auto pr-1">
                  {activeGroup.participants.map((p) => {
                    const sub = p.items.reduce((s, i) => s + i.price * i.quantity, 0);
                    const totalContribution = sub > 0 ? sub + sharedFeePerPerson : 0;
                    return (
                      <div
                        key={p.id}
                        className="p-3 rounded-xl bg-stone-50 border border-stone-200/70 space-y-2"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-extrabold text-stone-900">{p.name}</span>
                          <span className="font-bold text-stone-700">
                            Items: ₹{sub}
                            {sub > 0 && (
                              <span className="text-stone-500 font-normal">
                                {' '}
                                (Est. share: ₹{totalContribution})
                              </span>
                            )}
                          </span>
                        </div>
                        {p.items.length === 0 ? (
                          <p className="text-[11px] text-stone-400 italic">
                            No items selected yet
                          </p>
                        ) : (
                          <div className="space-y-1">
                            {p.items.map((item) => (
                              <div
                                key={item.menu_item_id}
                                className="flex items-center justify-between text-xs text-stone-700"
                              >
                                <span className="truncate pr-2">
                                  {item.quantity}x {item.name}
                                </span>
                                <div className="flex items-center gap-2 shrink-0">
                                  <span className="font-semibold">
                                    ₹{item.price * item.quantity}
                                  </span>
                                  {p.id === activeParticipant?.id &&
                                    activeGroup.status === 'open' && (
                                      <button
                                        type="button"
                                        onClick={() => handleUpdateQty(item.menu_item_id, 0)}
                                        aria-label={`Remove ${item.name}`}
                                        className="text-stone-400 hover:text-red-600 cursor-pointer"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    )}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Totals & Simulated Fees */}
                <div className="pt-3 border-t border-stone-200 space-y-2 text-xs">
                  <div className="flex justify-between text-stone-600">
                    <span>Group Food Subtotal</span>
                    <span className="font-bold text-stone-900">₹{groupSubtotal}</span>
                  </div>
                  <div className="flex justify-between text-stone-600">
                    <span>Estimated Delivery Fee (split {participantCount} ways)</span>
                    <span>₹{groupSubtotal > 0 ? activeGroup.delivery_fee : 0}</span>
                  </div>
                  <div className="flex justify-between text-stone-600">
                    <span>Estimated Platform Fee</span>
                    <span>₹{groupSubtotal > 0 ? activeGroup.platform_fee : 0}</span>
                  </div>
                  {activeGroup.group_budget_cap && (
                    <div className="flex justify-between text-stone-600">
                      <span>Configured Group Budget Cap</span>
                      <span className="font-bold text-[#FC8019]">
                        ₹{groupSubtotal} / ₹{activeGroup.group_budget_cap}
                      </span>
                    </div>
                  )}
                  <div className="pt-2 border-t border-stone-200 flex justify-between text-base font-extrabold text-stone-900">
                    <span>Estimated Total</span>
                    <span>₹{estimatedGrandTotal}</span>
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900 flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <span>
                    Individual contributions and checkout are <strong>simulated</strong> in this prototype. Not a live Swiggy payment.
                  </span>
                </div>

                {activeGroup.status === 'open' && (
                  <button
                    type="button"
                    disabled={submitting || groupSubtotal === 0}
                    onClick={handleConfirmDemoOrder}
                    className="w-full py-3 rounded-xl bg-[#FC8019] hover:bg-[#E56D0C] disabled:opacity-50 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm cursor-pointer transition-colors"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>
                      {submitting ? 'Confirming Demo Order...' : 'Confirm Demo Order'}
                    </span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
