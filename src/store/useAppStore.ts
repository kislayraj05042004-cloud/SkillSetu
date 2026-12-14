import { create } from 'zustand';
import { apiRequest, setInMemoryToken } from '../services/api';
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
  activeView: AppView;
  analyses: SkillAnalysisResult[];
  latestAnalysis: SkillAnalysisResult | null;
  roadmap: RoadmapData | null;
  errorBanner: string | null;

  setActiveView: (view: AppView) => void;
  setErrorBanner: (msg: string | null) => void;
  bootstrapSession: () => Promise<void>;
  setAuthenticatedUser: (user: UserProfile, accessToken: string) => void;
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
  activeView: 'landing',
  analyses: [],
  latestAnalysis: null,
  roadmap: null,
  errorBanner: null,

  setActiveView: (view) => set({ activeView: view, errorBanner: null }),
  setErrorBanner: (msg) => set({ errorBanner: msg }),

  bootstrapSession: async () => {
    try {
      const res = await apiRequest<{ access_token: string; user: UserProfile }>('/auth/refresh', { method: 'POST' }, false);
      setInMemoryToken(res.data.access_token);
      set({
        user: res.data.user,
        authChecked: true,
        activeView: res.data.user.role === 'STUDENT' ? 'dashboard' : 'admin',
      });
      await get().fetchHistoryAndRoadmap();
    } catch {
      setInMemoryToken(null);
      set({ user: null, authChecked: true });
    }
  },

  setAuthenticatedUser: (user, accessToken) => {
    setInMemoryToken(accessToken);
    set({
      user,
      authChecked: true,
      activeView: user.role === 'STUDENT' ? 'dashboard' : 'admin',
      errorBanner: null,
    });
    get().fetchHistoryAndRoadmap();
  },

  logout: async () => {
    try {
      await apiRequest('/auth/logout', { method: 'POST' }, false);
    } catch {
      /* ignore */
    }
    setInMemoryToken(null);
    set({
      user: null,
      analyses: [],
      latestAnalysis: null,
      roadmap: null,
      activeView: 'landing',
    });
  },

  refreshProfile: async () => {
    const res = await apiRequest<UserProfile>('/profile/me');
    set({ user: res.data });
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
