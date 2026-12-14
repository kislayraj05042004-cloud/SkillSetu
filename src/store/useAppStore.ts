import { create } from 'zustand';
import { apiRequest, setInMemoryToken } from '../services/api';
import { clearDemoSession, getSavedDemoUser, isDemoMode } from '../services/demoMode';
import type { RoadmapData, SkillAnalysisResult, UserProfile } from '../types';

export type AppView =
  | 'landing'
  | 'auth'
  | 'dashboard'
  | 'analyzer'
  | 'roadmap'
  | 'assessments'
  | 'interviews'
  | 'profile'
  | 'admin';

interface AppState {
  user: UserProfile | null;
  authChecked: boolean;
  demoMode: boolean;
  demoToast: string | null;
  activeView: AppView;
  analyses: SkillAnalysisResult[];
  latestAnalysis: SkillAnalysisResult | null;
  roadmap: RoadmapData | null;
  errorBanner: string | null;

  setActiveView: (view: AppView) => void;
  setErrorBanner: (msg: string | null) => void;
  setDemoToast: (msg: string | null) => void;
  bootstrapSession: () => Promise<void>;
  setAuthenticatedUser: (
    user: UserProfile,
    accessToken: string,
    opts?: { demoMode?: boolean; demoToast?: string | null }
  ) => void;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  fetchHistoryAndRoadmap: () => Promise<void>;
  setLatestAnalysis: (analysis: SkillAnalysisResult) => void;
  setRoadmap: (roadmap: RoadmapData | null) => void;
  updateUserProgress: (xp: number, level: number) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  user: null,
  authChecked: false,
  demoMode: isDemoMode(),
  demoToast: null,
  activeView: 'landing',
  analyses: [],
  latestAnalysis: null,
  roadmap: null,
  errorBanner: null,

  setActiveView: (view) => set({ activeView: view, errorBanner: null }),
  setErrorBanner: (msg) => set({ errorBanner: msg }),
  setDemoToast: (msg) => set({ demoToast: msg }),

  bootstrapSession: async () => {
    if (isDemoMode()) {
      const demoUser = getSavedDemoUser();
      if (demoUser) {
        setInMemoryToken('demo-local-token');
        set({
          user: demoUser,
          demoMode: true,
          authChecked: true,
          activeView: demoUser.role === 'STUDENT' ? 'dashboard' : 'admin',
        });
        await get().fetchHistoryAndRoadmap();
        return;
      }
    }

    try {
      const res = await apiRequest<{ access_token: string; user: UserProfile }>(
        '/auth/refresh',
        { method: 'POST' },
        false
      );
      if (res.isDemo) {
        // Do not auto-login unauthenticated landing page visitors into Demo Mode on initial refresh
        clearDemoSession();
        setInMemoryToken(null);
        set({ user: null, demoMode: false, authChecked: true });
        return;
      }
      setInMemoryToken(res.data.access_token);
      set({
        user: res.data.user,
        demoMode: false,
        authChecked: true,
        activeView: res.data.user.role === 'STUDENT' ? 'dashboard' : 'admin',
      });
      await get().fetchHistoryAndRoadmap();
    } catch {
      setInMemoryToken(null);
      set({ user: null, demoMode: false, authChecked: true });
    }
  },

  setAuthenticatedUser: (user, accessToken, opts) => {
    const isDemo = Boolean(opts?.demoMode);
    if (!isDemo) {
      clearDemoSession();
    }
    setInMemoryToken(accessToken);
    set({
      user,
      demoMode: isDemo,
      demoToast: opts?.demoToast ?? null,
      authChecked: true,
      activeView: user.role === 'STUDENT' ? 'dashboard' : 'admin',
      errorBanner: null,
    });
    get().fetchHistoryAndRoadmap();
  },

  logout: async () => {
    try {
      if (!get().demoMode) {
        await apiRequest('/auth/logout', { method: 'POST' }, false);
      }
    } catch {
      /* ignore */
    }
    clearDemoSession();
    setInMemoryToken(null);
    set({
      user: null,
      demoMode: false,
      demoToast: null,
      analyses: [],
      latestAnalysis: null,
      roadmap: null,
      activeView: 'landing',
    });
  },

  refreshProfile: async () => {
    const res = await apiRequest<UserProfile>('/profile/me');
    set({ user: res.data, demoMode: Boolean(res.isDemo) || get().demoMode });
  },

  fetchHistoryAndRoadmap: async () => {
    try {
      const [histRes, rmRes] = await Promise.all([
        apiRequest<{ items: SkillAnalysisResult[] }>('/skills/history'),
        apiRequest<RoadmapData | null>('/roadmap/latest'),
      ]);
      const items = histRes.data.items || [];
      set({
        analyses: items,
        latestAnalysis: items[0] || null,
        roadmap: rmRes.data,
      });
    } catch {
      /* ignore initial fetch errors */
    }
  },

  setLatestAnalysis: (analysis) =>
    set((state) => ({
      latestAnalysis: analysis,
      analyses: [analysis, ...state.analyses.filter((a) => a.id !== analysis.id)],
    })),

  setRoadmap: (roadmap) => set({ roadmap }),

  updateUserProgress: (xp, level) =>
    set((state) => (state.user ? { user: { ...state.user, xp, level } } : {})),
}));
