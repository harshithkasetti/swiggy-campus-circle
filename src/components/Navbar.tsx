import React from 'react';
import {
  Sparkles,
  Users,
  Compass,
  Home,
  TrendingUp,
  UserCheck,
  Database,
} from 'lucide-react';
import type { MCPStatus, StudentProfile } from '../types';

export type AppTab = 'landing' | 'home' | 'discover' | 'group' | 'ai' | 'impact';

interface NavbarProps {
  activeTab: AppTab;
  onNavigate: (tab: AppTab) => void;
  profile: StudentProfile | null;
  mcpStatus: MCPStatus | null;
  activeGroupCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onNavigate,
  profile,
  mcpStatus,
  activeGroupCount,
}) => {
  const navItems: { id: AppTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'home', label: 'Home', icon: <Home className="w-4 h-4" /> },
    { id: 'discover', label: 'Discover', icon: <Compass className="w-4 h-4" /> },
    {
      id: 'group',
      label: 'Group Order',
      icon: <Users className="w-4 h-4" />,
      badge: activeGroupCount > 0 ? activeGroupCount : undefined,
    },
    { id: 'ai', label: 'AI Assistant', icon: <Sparkles className="w-4 h-4" /> },
    { id: 'impact', label: 'Rewards & Impact', icon: <TrendingUp className="w-4 h-4" /> },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onNavigate('landing')}
            className="flex items-center gap-2.5 text-left group cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-[#FC8019] text-white font-extrabold flex items-center justify-center shadow-sm group-hover:bg-[#E56D0C] transition-colors">
              SC
            </div>
            <div>
              <div className="font-extrabold text-stone-900 text-sm sm:text-base leading-tight">
                Swiggy <span className="text-[#FC8019]">Campus Circle</span>
              </div>
              <div className="text-[11px] text-stone-500 hidden sm:block">
                Eat together. Spend smarter.
              </div>
            </div>
          </button>

          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`px-3.5 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#FFF3E8] text-[#FC8019]'
                      : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                  {item.badge !== undefined && (
                    <span className="px-1.5 py-0.5 text-[11px] rounded-full bg-[#FC8019] text-white font-bold">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('impact')}
              title={mcpStatus?.note || 'MCP & Data Source Status'}
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-xs font-medium text-stone-700 transition-colors cursor-pointer"
            >
              <Database className="w-3.5 h-3.5 text-[#FC8019]" />
              <span>
                {mcpStatus?.active_mode === 'mcp_live' ? 'MCP Live' : 'Demo Data'}
              </span>
            </button>

            {profile && (
              <button
                type="button"
                onClick={() => onNavigate('landing')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-stone-200 hover:border-orange-300 bg-white text-xs font-semibold text-stone-800 transition-colors cursor-pointer"
              >
                <UserCheck className="w-3.5 h-3.5 text-[#FC8019]" />
                <span className="max-w-[90px] truncate">{profile.name}</span>
                <span className="text-stone-400">•</span>
                <span className="text-[#FC8019]">₹{profile.preferred_budget}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-stone-200 px-2 py-1.5 flex items-center justify-around">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`relative flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                isActive ? 'text-[#FC8019]' : 'text-stone-500'
              }`}
            >
              {item.icon}
              <span>{item.label.split(' ')[0]}</span>
              {item.badge !== undefined && (
                <span className="absolute -top-0.5 right-1 w-4 h-4 text-[10px] rounded-full bg-[#FC8019] text-white flex items-center justify-center font-bold">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </>
  );
};
