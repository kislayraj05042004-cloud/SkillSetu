import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  Compass,
  Flame,
  MessageSquareText,
  ShieldAlert,
  Target,
  Trophy,
} from 'lucide-react';
import { MatchScoreRing } from '../components/charts/SkillCharts';
import { Badge, Button, Card, CountUpNumber, DashboardSkeleton } from '../components/ui/Primitives';
import { apiRequest } from '../services/api';
import { useAppStore } from '../store/useAppStore';

export function DashboardPage() {
  const { user, demoMode, demoToast, setDemoToast, latestAnalysis, roadmap, setActiveView } = useAppStore();
  const [recentRank, setRecentRank] = useState<{ score: number; count: number } | null>(null);
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    let active = true;
    apiRequest<{ attempts: any[] }>('/assessments/history')
      .then((res) => {
        if (!active) return;
        const list = res.data.attempts || [];
        if (list.length > 0) {
          setRecentRank({ score: list[0].score_percent, count: list.length });
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingStats(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (!user) return <DashboardSkeleton />;

  const firstName = user.full_name.split(' ')[0];
  const targetRole = latestAnalysis
    ? `${latestAnalysis.company_name} ${latestAnalysis.role_title}`
    : 'Flipkart SDE-1';
  const missingCount = latestAnalysis ? latestAnalysis.missing_skills.length : 3;
  const matchScore = latestAnalysis ? latestAnalysis.match_score : 76;

  const checklistValues = Object.values(user.readiness_checklist || {});
  const checklistDone = checklistValues.filter(Boolean).length;
  const completedTasks = roadmap ? roadmap.tasks.filter((t) => t.completed).length : 0;
  const totalTasks = roadmap ? roadmap.tasks.length : 0;
  const roadmapPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  if (loadingStats && !latestAnalysis && !roadmap) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="space-y-6">
      {demoToast && (
        <Card tone="lime" className="px-4 py-3 flex items-center justify-between gap-3 text-xs font-bold text-[#0B211A]">
          <span>{demoToast}</span>
          <button
            onClick={() => setDemoToast(null)}
            className="underline cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </Card>
      )}

      {/* Friendly Mentor Welcome Banner */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      >
        <Card tone="white" className="p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              {demoMode && (
                <Badge tone="orange">Demo Mode - Connect Backend for Real Data</Badge>
              )}
              {!user.is_verified && (
                <Badge tone="orange">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  Verify your email in Profile Settings to unlock campus drives
                </Badge>
              )}
            </div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0B211A]">
              <span
                className="w-2.5 h-2.5 rounded-full bg-[#FF7A29] border border-[#0B211A] inline-block shrink-0"
                aria-hidden="true"
              />
              Daily Mentor Check-in
            </div>
            <h1 className="font-heading text-[28px] font-bold leading-tight text-[#0B211A]">
              Hey {firstName}, you&apos;re just{' '}
              <span className="inline-block bg-[#D6FF3F] text-[#0B211A] px-2 py-1 rounded border border-[#0B211A]">
                {Math.max(1, missingCount)} skills
              </span>{' '}
              away from {targetRole}!
            </h1>
            <p className="text-sm text-[#3A3A3A] font-medium">
              {user.college} · {user.branch} · Batch {user.graduation_year} · CGPA {user.cgpa.toFixed(1)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Button variant="primary" onClick={() => setActiveView('analyzer')}>
              Analyze New JD
              <ArrowRight className="w-4 h-4" />
            </Button>
            <Button variant="outline" onClick={() => setActiveView('roadmap')}>
              Open Roadmap
            </Button>
          </div>
        </Card>
      </motion.div>

      {/* 6-Card Asymmetric Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Bento Card 1 (Big Skill Gap Card): 6 cols */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="md:col-span-6"
        >
          <Card lift className="p-6 h-full flex flex-col justify-between gap-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-heading text-xl font-bold text-[#0B211A]">Target Role Readiness</h2>
                <p className="text-[14px] text-[#3A3A3A] mt-0.5 font-medium">{targetRole}</p>
              </div>
              <Badge tone="lime">{latestAnalysis?.readiness_badge || 'Almost There'}</Badge>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-6">
              <MatchScoreRing score={matchScore} size={144} label="JD Match" />
              <div className="space-y-3 text-sm flex-1 w-full">
                <div className="flex justify-between items-center p-2.5 rounded-xl bg-[#FFF6E9] border border-[#0B211A]/15">
                  <span className="text-[#3A3A3A] font-medium">Est. CTC Band</span>
                  <span className="font-mono font-bold text-[#0B211A] tabular-nums">
                    {latestAnalysis?.salary_range_lpa || '18 - 34 LPA'}
                  </span>
                </div>
                <div className="flex justify-between items-center p-2.5 rounded-xl bg-[#FFF6E9] border border-[#0B211A]/15">
                  <span className="text-[#3A3A3A] font-medium">Matched Skills</span>
                  <CountUpNumber
                    value={latestAnalysis?.matched_skills.length ?? user.skills.length}
                    className="font-mono font-bold text-[#0B211A]"
                  />
                </div>
                <div className="flex justify-between items-center p-2.5 rounded-xl bg-[#FFF6E9] border border-[#0B211A]/15">
                  <span className="text-[#3A3A3A] font-medium">Missing Priority</span>
                  <CountUpNumber
                    value={missingCount}
                    className="font-mono font-bold text-[#0B211A]"
                  />
                </div>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Bento Card 2 (Small Streak & XP Card): 3 cols */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.18 }}
          className="md:col-span-3"
        >
          <Card tone="lime" lift className="p-6 h-full flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-[#0B211A]">
                  Prep Streak
                </span>
                <span className="w-8 h-8 rounded-xl bg-[#FF7A29] border-2 border-[#0B211A] flex items-center justify-center text-[#0B211A]">
                  <Flame className="w-4 h-4" />
                </span>
              </div>
              <div className="font-heading text-4xl font-bold text-[#0B211A] tabular-nums">
                <CountUpNumber value={user.streak_days} suffix="d" className="text-[#0B211A]" />
              </div>
              <p className="text-xs text-[#0B211A] font-semibold mt-1">
                Level {user.level} · <CountUpNumber value={user.xp} suffix=" XP" className="text-[#0B211A]" />
              </p>
            </div>

            <div className="p-3 rounded-xl bg-white border-2 border-[#0B211A] text-xs font-medium text-[#0B211A]">
              Keep your daily streak alive—finish one module tonight to stay ahead of your batch!
            </div>
          </Card>
        </motion.div>

        {/* Bento Card 3 (Priority Skill Gaps): 3 cols */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.24 }}
          className="md:col-span-3"
        >
          <Card lift className="p-6 h-full flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-heading text-lg font-bold text-[#0B211A]">Priority Gaps</h2>
                <Target className="w-4 h-4 text-[#FF7A29]" />
              </div>

              {latestAnalysis && latestAnalysis.missing_skills.length > 0 ? (
                <div className="space-y-2">
                  {latestAnalysis.missing_skills.slice(0, 3).map((m) => (
                    <div
                      key={m.name}
                      className="flex items-center justify-between py-2 border-b border-[#0B211A]/10 last:border-0"
                    >
                      <div className="min-w-0 pr-2">
                        <p className="text-sm font-semibold text-[#0B211A] truncate">{m.name}</p>
                        <p className="text-[11px] text-[#3A3A3A] truncate">{m.category}</p>
                      </div>
                      <Badge tone={m.priority === 'High' ? 'orange' : 'sand'}>{m.priority}</Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#3A3A3A] leading-relaxed">
                  Zero gaps flagged on your last check! Try benchmarking against Amazon or Flipkart SDE-1.
                </p>
              )}
            </div>

            <Button variant="outline" size="sm" className="w-full" onClick={() => setActiveView('roadmap')}>
              Plan Missing Skills
            </Button>
          </Card>
        </motion.div>

        {/* Bento Card 4 (Active Roadmap Preview): 5 cols */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="md:col-span-5"
        >
          <Card lift className="p-6 h-full flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h2 className="font-heading text-lg font-bold text-[#0B211A]">Active Learning Roadmap</h2>
                  <p className="text-xs text-[#3A3A3A]">
                    {roadmap
                      ? `${roadmap.title} · ${completedTasks}/${totalTasks} days done (${roadmapPct}%)`
                      : 'Generate a 4, 8, or 12 week plan'}
                  </p>
                </div>
                <button
                  onClick={() => setActiveView('roadmap')}
                  className="text-xs font-bold text-[#0B211A] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  View all <Compass className="w-3.5 h-3.5" />
                </button>
              </div>

              {roadmap && roadmap.tasks.length > 0 ? (
                <div className="space-y-2.5">
                  {roadmap.tasks.slice(0, 3).map((t) => (
                    <div
                      key={t.id}
                      className="p-3 rounded-xl border-2 border-[#0B211A]/20 bg-[#FFF6E9] flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold text-[#3A3A3A]">
                          Week {t.week} · Day {t.day} · {t.skill}
                        </p>
                        <p className="text-sm font-bold text-[#0B211A] truncate">{t.topic}</p>
                      </div>
                      <Badge tone={t.completed ? 'lime' : 'sand'}>
                        {t.completed ? 'Done' : `+${t.xp} XP`}
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-6 rounded-2xl bg-[#FFF6E9] border-2 border-dashed border-[#0B211A]/30 text-center space-y-3">
                  <p className="text-sm text-[#3A3A3A]">
                    No roadmap active yet. Let&apos;s turn your missing skills into daily 15-minute wins!
                  </p>
                  <Button variant="primary" size="sm" onClick={() => setActiveView('roadmap')}>
                    Generate My Roadmap
                  </Button>
                </div>
              )}
            </div>
          </Card>
        </motion.div>

        {/* Bento Card 5 (Assessment Standing): 4 cols */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.36 }}
          className="md:col-span-4"
        >
          <Card lift className="p-6 h-full flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-heading text-lg font-bold text-[#0B211A]">Assessment Standing</h2>
                <Trophy className="w-4 h-4 text-[#FF7A29]" />
              </div>

              {recentRank ? (
                <div className="p-4 rounded-2xl bg-[#FFF6E9] border-2 border-[#0B211A] space-y-1">
                  <p className="text-xs font-semibold text-[#3A3A3A]">Latest Mock Assessment Score</p>
                  <CountUpNumber
                    value={recentRank.score}
                    suffix="%"
                    className="font-heading text-3xl font-bold text-[#0B211A]"
                  />
                  <p className="text-xs text-[#3A3A3A]">
                    {recentRank.count} completed tests · Certificate ready
                  </p>
                </div>
              ) : (
                <p className="text-sm text-[#3A3A3A] leading-relaxed">
                  Take a 60-minute TCS NQT, Accenture, or Full DSA coding mock to benchmark your batch rank.
                </p>
              )}
            </div>

            <Button variant="primary" size="sm" className="w-full" onClick={() => setActiveView('assessments')}>
              <Code2 className="w-4 h-4" />
              Open Coding Assessment
            </Button>
          </Card>
        </motion.div>

        {/* Bento Card 6 (Placement Readiness & Mock Q&A Hub): 3 cols */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.42 }}
          className="md:col-span-3"
        >
          <Card tone="sand" lift className="p-6 h-full flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-heading text-lg font-bold text-[#0B211A]">Readiness</h2>
                <CheckCircle2 className="w-4 h-4 text-[#0B211A]" />
              </div>
              <div className="font-heading text-3xl font-bold text-[#0B211A] tabular-nums">
                {checklistDone}/5
              </div>
              <p className="text-xs text-[#3A3A3A] mt-1">Milestones checked before Day-1</p>

              <div className="h-3 rounded-full bg-white border-2 border-[#0B211A] overflow-hidden mt-3">
                <div
                  className="h-full bg-[#FF7A29] transition-all duration-500"
                  style={{ width: `${Math.max(8, (checklistDone / 5) * 100)}%` }}
                />
              </div>
            </div>

            <Button variant="lime" size="sm" className="w-full" onClick={() => setActiveView('interviews')}>
              <MessageSquareText className="w-4 h-4" />
              Mock Q&amp;A &amp; Checklist
            </Button>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
