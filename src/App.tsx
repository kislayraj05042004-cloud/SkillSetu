/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Suspense, lazy, useEffect } from 'react';
import { SidebarLayout } from './components/layout/Sidebar';
import {
  AssessmentSkeleton,
  DashboardSkeleton,
  PageSkeleton,
  RoadmapSkeleton,
} from './components/ui/Primitives';
import { LandingPage } from './pages/LandingPage';
import { useAppStore } from './store/useAppStore';

const AuthPage = lazy(() =>
  import('./pages/AuthPage').then((m) => ({ default: m.AuthPage }))
);
const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const SkillAnalyzerPage = lazy(() =>
  import('./pages/SkillAnalyzerPage').then((m) => ({ default: m.SkillAnalyzerPage }))
);
const RoadmapPage = lazy(() =>
  import('./pages/RoadmapPage').then((m) => ({ default: m.RoadmapPage }))
);
const AssessmentPage = lazy(() =>
  import('./pages/AssessmentPage').then((m) => ({ default: m.AssessmentPage }))
);
const InterviewPrepPage = lazy(() =>
  import('./pages/InterviewPrepPage').then((m) => ({ default: m.InterviewPrepPage }))
);
const ProfileSettingsPage = lazy(() =>
  import('./pages/ProfileSettingsPage').then((m) => ({ default: m.ProfileSettingsPage }))
);
const AdminDashboardPage = lazy(() =>
  import('./pages/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);

export default function App() {
  const { user, authChecked, activeView, bootstrapSession } = useAppStore();

  useEffect(() => {
    bootstrapSession();
  }, [bootstrapSession]);

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-[#FFF6E9] flex items-center justify-center p-6">
        <div className="nb-card p-7 text-center space-y-2.5 max-w-xs w-full">
          <div className="w-10 h-10 mx-auto rounded-xl bg-[#0B211A] text-[#D6FF3F] font-heading text-xl font-bold flex items-center justify-center">
            S
          </div>
          <div className="font-heading text-2xl font-bold text-[#0B211A]">SkillSetu</div>
          <p className="text-xs font-medium text-[#5A5A4A]">Warming up your placement workspace...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    if (activeView === 'auth') {
      return (
        <Suspense fallback={<PageSkeleton />}>
          <AuthPage />
        </Suspense>
      );
    }
    return <LandingPage />;
  }

  return (
    <SidebarLayout>
      {activeView === 'dashboard' && (
        <Suspense fallback={<DashboardSkeleton />}>
          <DashboardPage />
        </Suspense>
      )}
      {activeView === 'analyzer' && (
        <Suspense fallback={<PageSkeleton />}>
          <SkillAnalyzerPage />
        </Suspense>
      )}
      {activeView === 'roadmap' && (
        <Suspense fallback={<RoadmapSkeleton />}>
          <RoadmapPage />
        </Suspense>
      )}
      {activeView === 'assessments' && (
        <Suspense fallback={<AssessmentSkeleton />}>
          <AssessmentPage />
        </Suspense>
      )}
      {activeView === 'interviews' && (
        <Suspense fallback={<PageSkeleton />}>
          <InterviewPrepPage />
        </Suspense>
      )}
      {activeView === 'profile' && (
        <Suspense fallback={<PageSkeleton />}>
          <ProfileSettingsPage />
        </Suspense>
      )}
      {activeView === 'admin' && (
        <Suspense fallback={<PageSkeleton />}>
          <AdminDashboardPage />
        </Suspense>
      )}
    </SidebarLayout>
  );
}
