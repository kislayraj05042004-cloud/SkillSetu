import React, { useEffect, useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import { motion } from 'motion/react';
import {
  ArrowDown,
  ArrowUp,
  Bell,
  BookOpen,
  Check,
  Download,
  ExternalLink,
  GripVertical,
  PlayCircle,
  Sparkles,
} from 'lucide-react';
import { Badge, Button, Card, CountUpNumber, RoadmapSkeleton, SectionHeading } from '../components/ui/Primitives';
import { apiRequest } from '../services/api';
import { useAppStore } from '../store/useAppStore';
import type { RoadmapData, RoadmapTask } from '../types';
import { exportRoadmapToPdf } from '../utils/pdfExport';

const WEEK1_DEFAULT_SKILLS = ['System Design', 'Redis', 'PostgreSQL', 'Docker', 'API Design'];

const EXTENDED_SKILL_TOPICS: Array<{
  skill: string;
  category: string;
  topic: string;
  theory: string;
  practice: string;
}> = [
  {
    skill: 'System Design',
    category: 'Architecture & Scale',
    topic: 'System Design Essentials & Campus Interview Patterns',
    theory: 'Review load balancing, horizontal vs vertical scaling, caching layers, and CAP theorem tradeoffs.',
    practice: 'Sketch a high-level architecture diagram for a URL shortener handling 10k RPS.',
  },
  {
    skill: 'Redis',
    category: 'Caching & Performance',
    topic: 'Redis Caching Strategies & TTL Eviction Patterns',
    theory: 'Understand cache-aside vs write-through, Redis data structures (Sorted Sets, Hashes), and eviction policies.',
    practice: 'Implement a sliding-window rate limiter using Redis sorted sets or counters.',
  },
  {
    skill: 'PostgreSQL',
    category: 'Databases & Indexing',
    topic: 'PostgreSQL Indexing, ACID & Query Plans',
    theory: 'Master B-Tree vs GIN indexes, EXPLAIN ANALYZE, transaction isolation levels, and N+1 query elimination.',
    practice: 'Optimize a slow multi-join orders query using composite indexes and verify with EXPLAIN.',
  },
  {
    skill: 'Docker',
    category: 'DevOps & Deployment',
    topic: 'Docker Containers, Layers & Multi-Stage Builds',
    theory: 'Learn container isolation, Dockerfile layer caching, multi-stage builds, and Docker Compose networking.',
    practice: 'Containerize a FastAPI + PostgreSQL service with a lean multi-stage Dockerfile.',
  },
  {
    skill: 'API Design',
    category: 'Backend Engineering',
    topic: 'RESTful API Design, Idempotency & Pagination',
    theory: 'Cover HTTP status semantics, cursor vs offset pagination, idempotency keys, and JWT auth flows.',
    practice: 'Design idempotent payment webhook and cursor-paginated feed endpoints.',
  },
  {
    skill: 'Apache Kafka',
    category: 'Distributed Systems',
    topic: 'Kafka Topics, Partitions & Consumer Groups',
    theory: 'Explore event streaming, partition ordering guarantees, consumer offsets, and dead-letter queues.',
    practice: 'Trace an async order-notification pipeline with producer, topic partitions, and consumer group.',
  },
  {
    skill: 'Low-Level Design',
    category: 'Object-Oriented Design',
    topic: 'SOLID Principles & Strategy/Factory Patterns',
    theory: 'Apply SOLID principles, Strategy, Observer, and Singleton patterns cleanly in machine coding rounds.',
    practice: 'Write modular LLD classes for a Parking Lot or Splitwise expense splitter in 45 mins.',
  },
  {
    skill: 'Data Structures',
    category: 'DSA Foundations',
    topic: 'Trees, Heaps & Sliding Window Mastery',
    theory: 'Revise monotonic stacks, priority queues, binary tree traversals, and two-pointer invariants.',
    practice: 'Solve 3 timed LeetCode Medium problems (Top K Frequent, Merge K Lists, Sliding Window Max).',
  },
  {
    skill: 'Dynamic Programming',
    category: 'Problem Solving',
    topic: '1D/2D DP Transitions & Memoization Patterns',
    theory: 'Identify overlapping subproblems, state definitions, base cases, and space-optimized tabulation.',
    practice: 'Solve Coin Change, Longest Increasing Subsequence, and Edit Distance from scratch.',
  },
  {
    skill: 'Graphs & Trees',
    category: 'Algorithms',
    topic: 'BFS, DFS, Topological Sort & Shortest Paths',
    theory: 'Review adjacency lists, cycle detection, Kahn topological sort, Dijkstra, and Union-Find DSU.',
    practice: 'Solve Course Schedule II and Network Delay Time under a 35-minute timer.',
  },
  {
    skill: 'Operating Systems',
    category: 'CS Fundamentals',
    topic: 'Processes, Threads, Deadlocks & Virtual Memory',
    theory: 'Compare mutex vs semaphore, context switching, deadlock prevention, and page replacement.',
    practice: 'Answer 10 rapid-fire OS interview questions on concurrency and scheduling.',
  },
  {
    skill: 'Computer Networks',
    category: 'CS Fundamentals',
    topic: 'HTTP/2, TLS Handshake, TCP Congestion & DNS',
    theory: 'Trace DNS resolution, TCP 3-way handshake, TLS 1.3 setup, and HTTPS load balancing.',
    practice: 'Walk through every network hop when a browser opens a web app.',
  },
  {
    skill: 'SQL & Joins',
    category: 'Databases',
    topic: 'Window Functions, CTEs & Aggregations',
    theory: 'Master RANK(), DENSE_RANK(), ROW_NUMBER(), recursive CTEs, and HAVING vs WHERE.',
    practice: 'Write SQL queries to find top-3 salaries per department and 7-day rolling retention.',
  },
  {
    skill: 'TypeScript & React',
    category: 'Frontend Engineering',
    topic: 'React Rendering Lifecycle, Hooks & State Patterns',
    theory: 'Understand reconciliation, memoization, custom hooks, error boundaries, and bundle splitting.',
    practice: 'Build a debounced searchable data table with clean loading and empty states.',
  },
  {
    skill: 'CI/CD & Git',
    category: 'Engineering Workflow',
    topic: 'Git Rebasing, Automated Tests & CI Pipelines',
    theory: 'Review interactive rebase, cherry-pick, GitHub Actions lint/build stages, and rollback safety.',
    practice: 'Configure a lint + test + build workflow and resolve a sample merge conflict.',
  },
  {
    skill: 'Cloud & Security',
    category: 'Production Readiness',
    topic: 'OWASP Top 10, Rate Limiting & Cloud Hosting',
    theory: 'Audit XSS, SQL injection, CORS rules, secret management, and health-check probes.',
    practice: 'Perform a 10-point security checklist on a sample full-stack repository.',
  },
];

function getSkillDetail(skillName: string, week: number, day: number) {
  const found = EXTENDED_SKILL_TOPICS.find(
    (item) => item.skill.toLowerCase() === skillName.toLowerCase()
  );
  if (found) return found;
  return {
    skill: skillName,
    category: week % 2 === 1 ? 'Core Placement Stack' : 'Production & Interview Prep',
    topic: `${skillName} Essentials & Interview Patterns`,
    theory: `Review core concepts, real-world tradeoffs, and high-frequency campus interview questions on ${skillName}.`,
    practice: `Complete 2 hands-on coding or architecture drills applying ${skillName} for Week ${week} Day ${day}.`,
  };
}

function buildSevenDayWeekTasks(
  existingTasks: RoadmapTask[],
  durationWeeks: number,
  targetRole: string,
  missingSkills: string[]
): RoadmapTask[] {
  const safeWeeks = Math.max(1, durationWeeks || 8);
  const dynamicQueue = Array.from(
    new Set([
      ...missingSkills.filter(Boolean),
      ...WEEK1_DEFAULT_SKILLS,
      ...EXTENDED_SKILL_TOPICS.map((t) => t.skill),
    ])
  );

  const result: RoadmapTask[] = [];

  for (let week = 1; week <= safeWeeks; week++) {
    const existingForWeek = existingTasks.filter((t) => t.week === week);
    if (existingForWeek.length >= 7) {
      result.push(...existingForWeek.slice(0, 7));
      continue;
    }
    const usedDays = new Set<number>();
    const weekSlots = new Map<number, RoadmapTask>();

    existingForWeek.forEach((task) => {
      const normalizedDay = task.day >= 1 && task.day <= 7 ? task.day : 0;
      if (normalizedDay > 0 && !usedDays.has(normalizedDay)) {
        usedDays.add(normalizedDay);
        weekSlots.set(normalizedDay, { ...task, day: normalizedDay });
      }
    });

    // Place any overflow existing tasks into unused days
    existingForWeek.forEach((task) => {
      if ([...weekSlots.values()].some((v) => v.id === task.id)) return;
      for (let d = 1; d <= 7; d++) {
        if (!usedDays.has(d)) {
          usedDays.add(d);
          weekSlots.set(d, { ...task, day: d });
          break;
        }
      }
    });

    const weekSkillPool =
      week === 1
        ? Array.from(new Set([...WEEK1_DEFAULT_SKILLS, ...dynamicQueue]))
        : dynamicQueue;

    const weekCoreSkills: string[] = [];
    for (let d = 1; d <= 5; d++) {
      const existing = weekSlots.get(d);
      if (existing) {
        weekCoreSkills.push(existing.skill);
      } else {
        const offset = week === 1 ? d - 1 : (week - 1) * 5 + (d - 1);
        const picked = weekSkillPool[offset % weekSkillPool.length];
        weekCoreSkills.push(picked);
      }
    }

    for (let day = 1; day <= 7; day++) {
      const existing = weekSlots.get(day);
      if (existing) {
        result.push(existing);
        continue;
      }

      if (day === 6) {
        const focusA = weekCoreSkills[0] || 'System Design';
        const focusB = weekCoreSkills[1] || 'PostgreSQL';
        result.push({
          id: `filled-w${week}-d6`,
          week,
          day: 6,
          skill: 'Mini Project',
          category: 'Weekend Build Sprint',
          topic: `Week ${week} Mini Project: Build with ${focusA} & ${focusB}`,
          theory_15m: `Review integration checklist combining ${focusA}, ${focusB}, error handling, and clean README documentation.`,
          video_url:
            'https://www.youtube.com/results?search_query=' +
            encodeURIComponent(`${focusA} ${focusB} project tutorial`),
          docs_url: 'https://roadmap.sh/',
          practice_task: `Build and benchmark a mini service integrating ${focusA} and ${focusB} tailored for ${targetRole}.`,
          mini_project: `Deploy or demo your Week ${week} ${focusA} + ${focusB} mini project with 3 automated test cases.`,
          is_mini_project: true,
          xp: 100,
          completed: false,
        });
      } else if (day === 7) {
        const summarySkills = weekCoreSkills.slice(0, 3).join(', ');
        result.push({
          id: `filled-w${week}-d7`,
          week,
          day: 7,
          skill: 'Revision + Mock Test',
          category: 'Weekly Checkpoint',
          topic: `Week ${week} Revision + Timed Mock Test`,
          theory_15m: `Consolidate flash notes across ${summarySkills} and review common interview pitfalls from Week ${week}.`,
          video_url:
            'https://www.youtube.com/results?search_query=' +
            encodeURIComponent(`${targetRole} mock interview preparation`),
          docs_url: 'https://roadmap.sh/',
          practice_task: `Take a 30-minute timed revision quiz and 1 mock interview drill covering ${summarySkills}.`,
          mini_project: '',
          is_mini_project: false,
          xp: 90,
          completed: false,
        });
      } else {
        const skillName = weekCoreSkills[day - 1] || WEEK1_DEFAULT_SKILLS[(day - 1) % WEEK1_DEFAULT_SKILLS.length];
        const detail = getSkillDetail(skillName, week, day);
        result.push({
          id: `filled-w${week}-d${day}`,
          week,
          day,
          skill: detail.skill,
          category: detail.category,
          topic: detail.topic,
          theory_15m: detail.theory,
          video_url:
            'https://www.youtube.com/results?search_query=' +
            encodeURIComponent(`${detail.skill} interview tutorial`),
          docs_url: 'https://roadmap.sh/',
          practice_task: detail.practice,
          mini_project: '',
          is_mini_project: false,
          xp: 55,
          completed: false,
        });
      }
    }
  }

  return result;
}

export function RoadmapPage() {
  const { user, latestAnalysis, roadmap, setRoadmap, updateUserProgress, refreshProfile } = useAppStore();
  const [weeks, setWeeks] = useState<4 | 8 | 12>(8);
  const [targetRole, setTargetRole] = useState(
    latestAnalysis ? `${latestAnalysis.company_name} ${latestAnalysis.role_title}` : 'Flipkart SDE-1'
  );
  const [targetDate, setTargetDate] = useState('2026-08-15');
  const [activeWeek, setActiveWeek] = useState<number>(1);
  const [loading, setLoading] = useState(false);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [reminderTime, setReminderTime] = useState(user?.reminder_time || '20:00');
  const [notice, setNotice] = useState<string | null>(null);
  const [localCompletedMap, setLocalCompletedMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!roadmap?.id) return;
    try {
      const saved = localStorage.getItem(`skillsetu_roadmap_filled_${roadmap.id}`);
      if (saved) {
        setLocalCompletedMap(JSON.parse(saved));
      } else {
        setLocalCompletedMap({});
      }
    } catch {
      setLocalCompletedMap({});
    }
  }, [roadmap?.id]);

  const missingSkillNames = useMemo(
    () =>
      latestAnalysis?.missing_skills.length
        ? latestAnalysis.missing_skills.map((m) => m.name)
        : WEEK1_DEFAULT_SKILLS,
    [latestAnalysis]
  );

  const normalizedRoadmap = useMemo<RoadmapData | null>(() => {
    if (!roadmap) return null;
    const rawTasks = buildSevenDayWeekTasks(
      roadmap.tasks || [],
      roadmap.duration_weeks || 8,
      roadmap.title || targetRole,
      missingSkillNames
    ).map((t) =>
      Object.prototype.hasOwnProperty.call(localCompletedMap, t.id)
        ? { ...t, completed: localCompletedMap[t.id] }
        : t
    );

    return {
      ...roadmap,
      duration_weeks: Math.max(1, roadmap.duration_weeks || 8),
      tasks: rawTasks,
    };
  }, [roadmap, targetRole, missingSkillNames, localCompletedMap]);

  useEffect(() => {
    if (normalizedRoadmap && activeWeek > normalizedRoadmap.duration_weeks) {
      setActiveWeek(1);
    }
  }, [normalizedRoadmap, activeWeek]);

  const saveLocalOverride = (roadmapId: string, taskId: string, completed: boolean) => {
    setLocalCompletedMap((prev) => {
      const next = { ...prev, [taskId]: completed };
      try {
        localStorage.setItem(`skillsetu_roadmap_filled_${roadmapId}`, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  };

  const handleGenerate = async () => {
    setLoading(true);
    setNotice(null);
    try {
      const missingSkills = latestAnalysis?.missing_skills.length
        ? latestAnalysis.missing_skills.map((m) => m.name)
        : ['System Design', 'Redis', 'PostgreSQL', 'Docker', 'API Design'];
      const res = await apiRequest<RoadmapData>('/roadmap/generate', {
        method: 'POST',
        body: JSON.stringify({
          target_role: targetRole,
          missing_skills: missingSkills,
          duration_weeks: weeks,
          target_date: targetDate,
        }),
      });
      const completedSevenDay = buildSevenDayWeekTasks(
        res.data.tasks || [],
        res.data.duration_weeks || weeks,
        targetRole,
        missingSkills
      );
      setLocalCompletedMap({});
      setRoadmap({ ...res.data, tasks: completedSevenDay });
      setActiveWeek(1);
    } catch (err: any) {
      setNotice(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleTask = async (task: RoadmapTask) => {
    if (!normalizedRoadmap) return;
    const nextCompleted = !task.completed;
    saveLocalOverride(normalizedRoadmap.id, task.id, nextCompleted);

    const updatedTasks = normalizedRoadmap.tasks.map((t) =>
      t.id === task.id ? { ...t, completed: nextCompleted } : t
    );
    setRoadmap({ ...normalizedRoadmap, tasks: updatedTasks });

    if (task.id.startsWith('filled-')) {
      const delta = nextCompleted ? task.xp : -task.xp;
      const nextXp = Math.max(0, (user?.xp || 0) + delta);
      const nextLevel = Math.min(10, Math.floor(nextXp / 250) + 1);
      updateUserProgress(nextXp, nextLevel);
      if (nextLevel > (user?.level || 1)) {
        confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
        setNotice(`Level Up! Awesome work — you reached Level ${nextLevel}!`);
      }
      return;
    }

    try {
      const res = await apiRequest<{ tasks: RoadmapTask[]; xp: number; level: number; leveled_up: boolean }>(
        `/roadmap/${normalizedRoadmap.id}/tasks/${task.id}/toggle`,
        { method: 'POST' }
      );
      const serverStateById = new Map(res.data.tasks.map((st) => [st.id, st]));
      const merged = updatedTasks.map((t) => {
        const srv = serverStateById.get(t.id);
        return srv ? { ...t, completed: srv.completed } : t;
      });
      setRoadmap({ ...normalizedRoadmap, tasks: merged });
      updateUserProgress(res.data.xp, res.data.level);
      if (res.data.leveled_up) {
        confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
        setNotice(`Level Up! Awesome work — you reached Level ${res.data.level}!`);
      }
    } catch {
      /* Local completion state already updated above */
    }
  };

  const reorderTasks = async (fromGlobalIdx: number, toGlobalIdx: number) => {
    if (
      !normalizedRoadmap ||
      fromGlobalIdx === toGlobalIdx ||
      toGlobalIdx < 0 ||
      toGlobalIdx >= normalizedRoadmap.tasks.length
    ) {
      return;
    }
    const copy = [...normalizedRoadmap.tasks];
    const [moved] = copy.splice(fromGlobalIdx, 1);
    copy.splice(toGlobalIdx, 0, moved);
    setRoadmap({ ...normalizedRoadmap, tasks: copy });
    try {
      await apiRequest(`/roadmap/${normalizedRoadmap.id}/reorder`, {
        method: 'PATCH',
        body: JSON.stringify({ tasks: copy }),
      });
    } catch {
      /* ignore */
    }
  };

  const handleSaveReminder = async () => {
    try {
      await apiRequest('/profile/me', { method: 'PUT', body: JSON.stringify({ reminder_time: reminderTime }) });
      await refreshProfile();
      setNotice(`Daily study reminder saved for ${reminderTime} IST`);
    } catch {
      /* ignore */
    }
  };

  const weekTasks = normalizedRoadmap
    ? normalizedRoadmap.tasks.filter((t) => t.week === activeWeek)
    : [];
  const weekCompletedCount = weekTasks.filter((t) => t.completed).length;
  const completedCount = normalizedRoadmap ? normalizedRoadmap.tasks.filter((t) => t.completed).length : 0;
  const totalCount = normalizedRoadmap ? normalizedRoadmap.tasks.length : 0;
  const pct = totalCount ? Math.round((completedCount / totalCount) * 100) : 0;

  if (loading && !normalizedRoadmap) {
    return <RoadmapSkeleton />;
  }

  return (
    <div className="space-y-6 min-h-screen h-auto overflow-visible">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <SectionHeading
          eyebrow="Personalized Study Plan"
          title="Your day-by-day placement timeline"
          highlightWord="timeline"
          subtitle="15-minute theory notes, curated YouTube & docs links, weekly mini-projects, and drag-to-reorder flexibility."
        />

        {normalizedRoadmap && (
          <Button
            variant="primary"
            size="sm"
            onClick={() => exportRoadmapToPdf(normalizedRoadmap, user?.full_name || 'Student')}
          >
            <Download className="w-4 h-4 text-[#D6FF3F]" />
            Download Roadmap PDF
          </Button>
        )}
      </div>

      {notice && (
        <Card tone="lime" className="p-3.5 text-xs font-bold text-[#0B211A]">
          {notice}
        </Card>
      )}

      {/* Generator Controls */}
      <Card className="p-6 grid md:grid-cols-12 gap-4 items-end">
        <div className="md:col-span-4">
          <label className="block text-xs font-bold text-[#0B211A] mb-1.5">Target Role</label>
          <input
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#0B211A] bg-white text-sm text-[#0B211A]"
          />
        </div>

        <div className="md:col-span-3">
          <label className="block text-xs font-bold text-[#0B211A] mb-1.5">Sprint Length</label>
          <div className="grid grid-cols-3 gap-1 p-1 bg-[#FFF6E9] border-2 border-[#0B211A] rounded-xl">
            {([4, 8, 12] as const).map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => setWeeks(w)}
                className={`py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                  weeks === w ? 'bg-[#0B211A] text-[#D6FF3F]' : 'text-[#0B211A] hover:bg-white'
                }`}
              >
                {w}W
              </button>
            ))}
          </div>
        </div>

        <div className="md:col-span-2">
          <label className="block text-xs font-bold text-[#0B211A] mb-1.5">Target Date</label>
          <input
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border-2 border-[#0B211A] bg-white text-sm text-[#0B211A] tabular-nums"
          />
        </div>

        <div className="md:col-span-3">
          <Button
            variant="lime"
            onClick={handleGenerate}
            disabled={loading}
            className="w-full"
          >
            <Sparkles className="w-4 h-4" />
            {loading ? 'Building Plan...' : normalizedRoadmap ? 'Regenerate Plan' : 'Generate Plan'}
          </Button>
        </div>
      </Card>

      {/* Progress & Daily Reminder */}
      {normalizedRoadmap ? (
        <div className="grid md:grid-cols-12 gap-6">
          <Card className="md:col-span-8 p-6 space-y-3">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2
                  className="font-heading text-lg font-bold text-[#0B211A]"
                  style={{ wordBreak: 'normal', whiteSpace: 'normal', lineHeight: 1.3, letterSpacing: 'normal' }}
                >
                  {normalizedRoadmap.title}
                </h2>
                <p className="text-xs text-[#3A3A3A] tabular-nums">
                  {completedCount} of {totalCount} daily modules completed · Target {normalizedRoadmap.target_date}
                </p>
              </div>
              <CountUpNumber
                value={pct}
                suffix="%"
                className="font-heading text-3xl font-bold text-[#0B211A]"
              />
            </div>
            <div className="h-4 rounded-full bg-[#FFF6E9] border-2 border-[#0B211A] overflow-hidden">
              <div
                className="h-full bg-[#D6FF3F] border-r-2 border-[#0B211A] transition-all duration-700 ease-out"
                style={{ width: `${Math.max(4, pct)}%` }}
              />
            </div>
          </Card>

          <Card tone="sand" className="md:col-span-4 p-6 flex flex-col justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-bold text-[#0B211A]">
              <Bell className="w-4 h-4 text-[#FF7A29]" />
              Daily Study Reminder
            </div>
            <div className="flex gap-2">
              <input
                type="time"
                value={reminderTime}
                onChange={(e) => setReminderTime(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl border-2 border-[#0B211A] bg-white text-sm font-mono tabular-nums text-[#0B211A]"
              />
              <Button variant="primary" size="sm" onClick={handleSaveReminder}>
                Save
              </Button>
            </div>
          </Card>
        </div>
      ) : (
        <Card className="p-10 text-center space-y-3">
          <h2 className="font-heading text-xl font-bold text-[#0B211A]">No Roadmap Active Yet</h2>
          <p className="text-sm text-[#3A3A3A] max-w-md mx-auto">
            Click &ldquo;Generate Plan&rdquo; above to turn your missing JD skills into a structured vertical study timeline.
          </p>
        </Card>
      )}

      {/* Week Filter Tabs & Vertical Timeline */}
      {normalizedRoadmap && (
        <div className="space-y-5 h-auto overflow-visible">
          <div className="flex flex-wrap gap-2 p-2 rounded-2xl bg-white border-2 border-[#0B211A] shadow-[4px_4px_0px_#0B211A]">
            {Array.from({ length: normalizedRoadmap.duration_weeks }, (_, i) => i + 1).map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => setActiveWeek(w)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap cursor-pointer border-2 ${
                  activeWeek === w
                    ? 'bg-[#0B211A] text-[#D6FF3F] border-[#0B211A]'
                    : 'border-transparent text-[#0B211A] hover:bg-[#FFF6E9]'
                }`}
              >
                Week {w}
              </button>
            ))}
          </div>

          {/* Dynamic Per-Week Progress Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-white border-2 border-[#0B211A] shadow-[4px_4px_0px_#0B211A]">
            <p className="text-sm font-bold text-[#0B211A] tabular-nums">
              Week {activeWeek}: {weekCompletedCount} of {weekTasks.length} daily modules
            </p>
            <Badge tone="lime">Show All 7 Days</Badge>
          </div>

          {/* Vertical Timeline — All 7 Days Expanded */}
          <div className="relative pl-6 sm:pl-10 space-y-5 h-auto overflow-visible before:content-[''] before:absolute before:left-2.5 sm:before:left-4 before:top-4 before:bottom-4 before:w-1 before:bg-[#0B211A] before:rounded-full">
            {weekTasks.map((task, idx) => {
              const globalIdx = normalizedRoadmap.tasks.findIndex((t) => t.id === task.id);
              return (
                <motion.div
                  key={`${activeWeek}-${task.id}`}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.28, delay: idx * 0.04 }}
                  draggable
                  onDragStart={() => setDragIdx(globalIdx)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragIdx !== null) reorderTasks(dragIdx, globalIdx);
                    setDragIdx(null);
                  }}
                  className="relative"
                >
                  {/* Timeline Node Marker */}
                  <button
                    type="button"
                    onClick={() => handleToggleTask(task)}
                    aria-label={`Mark ${task.topic} completed`}
                    className={`absolute -left-[25px] sm:-left-[34px] top-6 w-7 h-7 rounded-full border-2 border-[#0B211A] flex items-center justify-center cursor-pointer transition-transform hover:scale-110 ${
                      task.completed ? 'bg-[#D6FF3F] text-[#0B211A]' : 'bg-white text-[#0B211A]'
                    }`}
                  >
                    {task.completed ? (
                      <Check className="w-4 h-4 stroke-[3]" />
                    ) : (
                      <span className="text-[10px] font-mono font-bold">{task.day}</span>
                    )}
                  </button>

                  <Card
                    tone={task.completed ? 'sand' : 'white'}
                    lift
                    className={`p-5 sm:p-6 ${task.completed ? 'border-[#0B211A]' : ''}`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div className="space-y-2.5 flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <Badge tone={task.completed ? 'lime' : 'forest'}>Day {task.day}</Badge>
                          <Badge tone="sand">{task.skill}</Badge>
                          <span className="text-xs font-medium text-[#3A3A3A]">{task.category}</span>
                          <Badge tone="orange">+{task.xp} XP</Badge>
                        </div>

                        <h3
                          className={`font-sans text-lg font-bold ${
                            task.completed ? 'line-through text-[#3A3A3A]' : 'text-[#0B211A]'
                          }`}
                          style={{
                            wordBreak: 'normal',
                            whiteSpace: 'normal',
                            lineHeight: 1.3,
                            letterSpacing: 'normal',
                          }}
                        >
                          {task.topic}
                        </h3>

                        <p className="text-sm text-[#0B211A] leading-relaxed">
                          <strong className="font-bold">15-Min Theory:</strong> {task.theory_15m}
                        </p>

                        <p className="text-sm text-[#3A3A3A] leading-relaxed">
                          <strong className="font-bold text-[#0B211A]">Practice Task:</strong>{' '}
                          {task.practice_task}
                        </p>

                        {task.mini_project && (
                          <div className="p-3.5 rounded-xl bg-[#D6FF3F]/35 border-2 border-[#0B211A] text-xs font-medium text-[#0B211A]">
                            <strong>End-of-Week Mini Project:</strong> {task.mini_project}
                          </div>
                        )}

                        <div className="flex flex-wrap items-center gap-4 pt-1">
                          <a
                            href={task.video_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B211A] hover:text-[#0B211A] underline underline-offset-4"
                          >
                            <PlayCircle className="w-4 h-4 text-[#FF7A29]" />
                            Watch Video Lesson
                            <ExternalLink className="w-3 h-3" />
                          </a>
                          <a
                            href={task.docs_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B211A] hover:text-[#0B211A] underline underline-offset-4"
                          >
                            <BookOpen className="w-4 h-4 text-[#0B211A]" />
                            Official Documentation
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </div>

                      {/* Drag & Reorder Controls */}
                      <div className="flex sm:flex-col items-center gap-1.5 shrink-0 text-[#0B211A]">
                        <GripVertical className="w-4 h-4 cursor-grab hidden sm:block" />
                        <button
                          type="button"
                          onClick={() => reorderTasks(globalIdx, globalIdx - 1)}
                          className="p-1.5 rounded-lg border-2 border-[#0B211A] bg-white hover:bg-[#D6FF3F] text-[#0B211A] cursor-pointer"
                          title="Move earlier"
                          aria-label="Move earlier"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => reorderTasks(globalIdx, globalIdx + 1)}
                          className="p-1.5 rounded-lg border-2 border-[#0B211A] bg-white hover:bg-[#D6FF3F] text-[#0B211A] cursor-pointer"
                          title="Move later"
                          aria-label="Move later"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
