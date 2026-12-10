import React, { useCallback, useEffect, useState } from 'react';
import { Loader2, AlertCircle } from 'lucide-react';
import { Navbar, type AppTab } from './components/Navbar';
import { RestaurantMenuModal } from './components/RestaurantMenuModal';
import { LandingOnboardingPage } from './pages/LandingOnboardingPage';
import { HomeDashboardPage } from './pages/HomeDashboardPage';
import { DiscoverPage } from './pages/DiscoverPage';
import { GroupOrderPage } from './pages/GroupOrderPage';
import { AIAssistantPage } from './pages/AIAssistantPage';
import { ImpactRewardsPage } from './pages/ImpactRewardsPage';
import { api } from './services/api';
import type { GroupOrder, MCPStatus, Restaurant, StudentProfile } from './types';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>('landing');
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [groups, setGroups] = useState<GroupOrder[]>([]);
  const [mcpStatus, setMcpStatus] = useState<MCPStatus | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [menuModalRestaurant, setMenuModalRestaurant] = useState<Restaurant | null>(null);
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [preselectedRestaurantId, setPreselectedRestaurantId] = useState<string | null>(null);

  const [bootLoading, setBootLoading] = useState(true);
  const [bootError, setBootError] = useState<string | null>(null);

  const refreshGroups = useCallback(async () => {
    const grps = await api.listGroups();
    setGroups(grps);
  }, []);

  useEffect(() => {
    const bootstrap = async () => {
      setBootLoading(true);
      setBootError(null);
      try {
        const [prof, restRes, grps, mcp] = await Promise.all([
          api.getProfile(),
          api.listRestaurants(),
          api.listGroups(),
          api.getMCPStatus(),
        ]);
        setProfile(prof);
        setRestaurants(restRes.restaurants);
        setGroups(grps);
        setMcpStatus(mcp);
        if (grps.length > 0) {
          setSelectedGroupId(grps[0].id);
        }
      } catch (err) {
        setBootError(
          err instanceof Error
            ? err.message
            : 'Unable to reach Campus Circle API. Make sure the FastAPI backend is running.'
        );
      } finally {
        setBootLoading(false);
      }
    };
    bootstrap();
  }, []);

  const handleCompleteOnboarding = async (updated: StudentProfile) => {
    const saved = await api.updateProfile(updated);
    setProfile(saved);
    setActiveTab('home');
  };

  const handleStartGroupOrder = (restaurant: Restaurant) => {
    setMenuModalRestaurant(null);
    setPreselectedRestaurantId(restaurant.id);
    setActiveTab('group');
  };

  if (bootLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 text-stone-600">
        <Loader2 className="w-8 h-8 animate-spin text-[#FC8019]" />
        <p className="text-sm font-semibold">Loading Swiggy Campus Circle...</p>
      </div>
    );
  }

  if (bootError || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="card-surface p-6 max-w-md space-y-3 text-center">
          <AlertCircle className="w-8 h-8 text-red-600 mx-auto" />
          <h1 className="font-extrabold text-stone-900">Backend Connection Issue</h1>
          <p className="text-xs text-stone-600">{bootError}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-4 py-2 rounded-xl bg-[#FC8019] text-white text-xs font-bold cursor-pointer"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const openGroupCount = groups.filter((g) => g.status === 'open').length;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        activeTab={activeTab}
        onNavigate={(tab) => {
          if (tab !== 'group') setPreselectedRestaurantId(null);
          setActiveTab(tab);
        }}
        profile={profile}
        mcpStatus={mcpStatus}
        activeGroupCount={openGroupCount}
      />

      <main className="flex-1">
        {activeTab === 'landing' && (
          <LandingOnboardingPage
            initialProfile={profile}
            onCompleteOnboarding={handleCompleteOnboarding}
            onDemoExplore={() => setActiveTab('home')}
          />
        )}

        {activeTab === 'home' && (
          <HomeDashboardPage
            profile={profile}
            restaurants={restaurants}
            groups={groups}
            onNavigate={setActiveTab}
            onSelectCategory={(cat) => {
              setSelectedCategory(cat);
              setActiveTab('discover');
            }}
            onOpenRestaurant={setMenuModalRestaurant}
            onOpenGroup={(id) => {
              setSelectedGroupId(id);
              setPreselectedRestaurantId(null);
              setActiveTab('group');
            }}
            onCreateGroupQuick={() => {
              setPreselectedRestaurantId(restaurants[0]?.id || null);
              setActiveTab('group');
            }}
          />
        )}

        {activeTab === 'discover' && (
          <DiscoverPage
            initialCategory={selectedCategory}
            initialBudget={profile.preferred_budget}
            onOpenRestaurant={setMenuModalRestaurant}
            onStartGroupOrder={handleStartGroupOrder}
          />
        )}

        {activeTab === 'group' && (
          <GroupOrderPage
            profile={profile}
            restaurants={restaurants}
            groups={groups}
            selectedGroupId={selectedGroupId}
            preselectedRestaurantId={preselectedRestaurantId}
            onSelectGroup={(id) => {
              setPreselectedRestaurantId(null);
              setSelectedGroupId(id);
            }}
            onRefreshGroups={refreshGroups}
          />
        )}

        {activeTab === 'ai' && (
          <AIAssistantPage
            restaurants={restaurants}
            defaultBudget={profile.preferred_budget}
            defaultDietary={profile.dietary_preference}
            onStartGroupOrder={handleStartGroupOrder}
          />
        )}

        {activeTab === 'impact' && <ImpactRewardsPage mcpStatus={mcpStatus} />}
      </main>

      <RestaurantMenuModal
        restaurant={menuModalRestaurant}
        personalBudget={profile.preferred_budget}
        onClose={() => setMenuModalRestaurant(null)}
        onStartGroupOrder={handleStartGroupOrder}
      />
    </div>
  );
};

export default App;
