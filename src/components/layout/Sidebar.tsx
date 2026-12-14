import React, { useState } from 'react';
import {
  Building2,
  Code2,
  Flame,
  LayoutDashboard,
  LogOut,
  Map,
  Menu,
  MessageSquareText,
  Sparkles,
  Target,
  UserCog,
  X,
} from 'lucide-react';
import { AppView, useAppStore } from '../../store/useAppStore';

export function SidebarLayout({ children }: { children: React.ReactNode }) {
  const { user, activeView, setActiveView, logout } = useAppStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!user) return <>{children}</>;

  const isOfficerOrAdmin = user.role === 'PLACEMENT_OFFICER' || user.role === 'ADMIN';

  const navItems: Array<{
    id: AppView;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    hidden?: boolean;
  }> = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'analyzer', label: 'Skill Analyzer', icon: Target },
    { id: 'roadmap', label: 'Roadmap', icon: Map },
    { id: 'assessments', label: 'Assessments', icon: Code2 },
    { id: 'interviews', label: 'Interview Prep', icon: MessageSquareText },
    { id: 'admin', label: 'Placement Cell', icon: Building2, hidden: !isOfficerOrAdmin },
    { id: 'profile', label: 'Profile & Resume', icon: UserCog },
  ];

  const handleNav = (id: AppView) => {
    setActiveView(id);
    setMobileOpen(false);
  };

  const levelProgress = Math.min(100, ((user.xp % 250) / 250) * 100);

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0B211A] text-[#FFF6E9] p-5 w-[272px] border-r-2 border-[#0B211A]">
      <div className="flex items-center justify-between mb-8">
        <button
          onClick={() => handleNav(isOfficerOrAdmin ? 'admin' : 'dashboard')}
          className="inline-flex items-center gap-2.5 text-left group"
        >
          <span className="w-9 h-9 rounded-xl bg-[#D6FF3F] text-[#0B211A] border-2 border-[#FFF6E9] flex items-center justify-center font-heading font-bold text-lg shadow-[2px_2px_0px_#FF7A29]">
            S
          </span>
          <span className="font-heading text-xl font-bold tracking-tight text-[#FFF6E9] whitespace-nowrap">
            SkillSetu
          </span>
        </button>
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-[#FFF6E9]/80 hover:text-white"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-2" aria-label="Workspace Navigation">
        {navItems
          .filter((item) => !item.hidden)
          .map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all whitespace-nowrap border-2 ${
                  active
                    ? 'bg-[#D6FF3F] text-[#0B211A] border-[#D6FF3F] shadow-[3px_3px_0px_#FF7A29]'
                    : 'border-transparent text-[#FFF6E9]/80 hover:bg-white/10 hover:text-[#FFF6E9]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
      </nav>

      {user.role === 'STUDENT' && (
        <div className="mt-6 p-4 rounded-2xl bg-white/10 border-2 border-[#D6FF3F]/30 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1 font-bold text-[#D6FF3F]">
              <Sparkles className="w-3.5 h-3.5" />
              Level {user.level}
            </span>
            <span className="flex items-center gap-1 text-[#FF7A29] font-bold tabular-nums">
              <Flame className="w-3.5 h-3.5" />
              {user.streak_days}d streak
            </span>
          </div>
          <div className="h-2.5 rounded-full bg-white/15 overflow-hidden border border-white/20">
            <div
              className="h-full bg-[#D6FF3F] rounded-full transition-all duration-500"
              style={{ width: `${Math.max(10, levelProgress)}%` }}
            />
          </div>
          <div className="flex justify-between text-[11px] text-[#FFF6E9]/80 tabular-nums font-mono">
            <span>{user.xp} XP</span>
            <span>{250 - (user.xp % 250)} to Lv.{Math.min(10, user.level + 1)}</span>
          </div>
        </div>
      )}

      <div className="mt-5 pt-4 border-t border-white/15 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[#FFF6E9] truncate">{user.full_name}</p>
          <p className="text-xs text-[#FFF6E9]/70 truncate">
            {user.branch} · {user.college}
          </p>
        </div>
        <button
          onClick={() => logout()}
          className="p-2 rounded-xl border border-white/20 text-[#FFF6E9]/85 hover:bg-[#FF7A29] hover:text-[#0B211A] hover:border-[#0B211A] transition-colors shrink-0"
          title="Sign out"
          aria-label="Sign out"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#FFF6E9]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block shrink-0 sticky top-0 h-screen">{sidebarContent}</aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-[#0B211A]/60 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}

      {/* Main Content Viewport */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden flex items-center justify-between px-4 py-3 bg-[#FFF6E9]/90 backdrop-blur-md border-b-2 border-[#0B211A] sticky top-0 z-30">
          <button
            onClick={() => setMobileOpen(true)}
            className="p-2 rounded-xl border-2 border-[#0B211A] bg-white text-[#0B211A] shadow-[2px_2px_0px_#0B211A]"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-heading text-lg font-bold text-[#0B211A]">SkillSetu</span>
          <span className="px-2.5 py-1 rounded-lg bg-[#D6FF3F] border-2 border-[#0B211A] text-xs font-mono font-bold text-[#0B211A] tabular-nums">
            Lv.{user.level}
          </span>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1320px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
