import React, { useState } from 'react';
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

  const handleGenerate = async () => {
    setLoading(true);
    setNotice(null);
    try {
      const missingSkills = latestAnalysis?.missing_skills.length
        ? latestAnalysis.missing_skills.map((m) => m.name)
        : ['Low-Level Design', 'Redis', 'Apache Kafka', 'Dynamic Programming', 'System Design'];
      const res = await apiRequest<RoadmapData>('/roadmap/generate', {
        method: 'POST',
        body: JSON.stringify({
          target_role: targetRole,
          missing_skills: missingSkills,
          duration_weeks: weeks,
          target_date: targetDate,
        }),
      });
      setRoadmap(res.data);
      setActiveWeek(1);
    } catch (err: any) {
      setNotice(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleTask = async (task: RoadmapTask) => {
    if (!roadmap) return;
    try {
      const res = await apiRequest<{ tasks: RoadmapTask[]; xp: number; level: number; leveled_up: boolean }>(
        `/roadmap/${roadmap.id}/tasks/${task.id}/toggle`,
        { method: 'POST' }
      );
      setRoadmap({ ...roadmap, tasks: res.data.tasks });
      updateUserProgress(res.data.xp, res.data.level);
      if (res.data.leveled_up) {
        confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
        setNotice(`Level Up! Awesome work — you reached Level ${res.data.level}!`);
      }
    } catch {
      /* ignore */
    }
  };

  const reorderTasks = async (fromGlobalIdx: number, toGlobalIdx: number) => {
    if (!roadmap || fromGlobalIdx === toGlobalIdx || toGlobalIdx < 0 || toGlobalIdx >= roadmap.tasks.length) return;
    const copy = [...roadmap.tasks];
    const [moved] = copy.splice(fromGlobalIdx, 1);
    copy.splice(toGlobalIdx, 0, moved);
    setRoadmap({ ...roadmap, tasks: copy });
    try {
      await apiRequest(`/roadmap/${roadmap.id}/reorder`, {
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

  const weekTasks = roadmap ? roadmap.tasks.filter((t) => t.week === activeWeek) : [];
  const completedCount = roadmap ? roadmap.tasks.filter((t) => t.completed).length : 0;
  const totalCount = roadmap ? roadmap.tasks.length : 0;
  const pct = totalCount ? Math.round((completedCount / totalCount) * 100) : 0;

  if (loading && !roadmap) {
    return <RoadmapSkeleton />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <SectionHeading
          eyebrow="Personalized Study Plan"
          title="Your day-by-day placement timeline"
          highlightWord="timeline"
          subtitle="15-minute theory notes, curated YouTube & docs links, weekly mini-projects, and drag-to-reorder flexibility."
        />

        {roadmap && (
          <Button
            variant="primary"
            size="sm"
            onClick={() => exportRoadmapToPdf(roadmap, user?.full_name || 'Student')}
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
            {loading ? 'Building Plan...' : roadmap ? 'Regenerate Plan' : 'Generate Plan'}
          </Button>
        </div>
      </Card>

      {/* Progress & Daily Reminder */}
      {roadmap ? (
        <div className="grid md:grid-cols-12 gap-6">
          <Card className="md:col-span-8 p-6 space-y-3">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="font-heading text-lg font-bold text-[#0B211A]">{roadmap.title}</h2>
                <p className="text-xs text-[#5A5A4A] tabular-nums">
                  {completedCount} of {totalCount} daily modules completed · Target {roadmap.target_date}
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
          <p className="text-sm text-[#5A5A4A] max-w-md mx-auto">
            Click &ldquo;Generate Plan&rdquo; above to turn your missing JD skills into a structured vertical study timeline.
          </p>
        </Card>
      )}

      {/* Week Filter Tabs & Vertical Timeline */}
      {roadmap && (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2 p-2 rounded-2xl bg-white border-2 border-[#0B211A] shadow-[4px_4px_0px_#0B211A]">
            {Array.from({ length: roadmap.duration_weeks }, (_, i) => i + 1).map((w) => (
              <button
                key={w}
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

          {/* Vertical Timeline */}
          <div className="relative pl-6 sm:pl-10 space-y-5 before:content-[''] before:absolute before:left-2.5 sm:before:left-4 before:top-4 before:bottom-4 before:w-1 before:bg-[#0B211A] before:rounded-full">
            {weekTasks.map((task, idx) => {
              const globalIdx = roadmap.tasks.findIndex((t) => t.id === task.id);
              return (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: idx * 0.05 }}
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
                          <span className="text-xs font-medium text-[#5A5A4A]">{task.category}</span>
                          <Badge tone="orange">+{task.xp} XP</Badge>
                        </div>

                        <h3
                          className={`font-heading text-lg font-bold ${
                            task.completed ? 'line-through text-[#5A5A4A]' : 'text-[#0B211A]'
                          }`}
                        >
                          {task.topic}
                        </h3>

                        <p className="text-sm text-[#0B211A] leading-relaxed">
                          <strong className="font-bold">15-Min Theory:</strong> {task.theory_15m}
                        </p>

                        <p className="text-sm text-[#5A5A4A] leading-relaxed">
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
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B211A] hover:text-[#FF7A29] underline underline-offset-4"
                          >
                            <PlayCircle className="w-4 h-4 text-[#FF7A29]" />
                            Watch Video Lesson
                            <ExternalLink className="w-3 h-3" />
                          </a>
                          <a
                            href={task.docs_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B211A] hover:text-[#FF7A29] underline underline-offset-4"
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
                          onClick={() => reorderTasks(globalIdx, globalIdx - 1)}
                          className="p-1.5 rounded-lg border-2 border-[#0B211A] bg-white hover:bg-[#D6FF3F] text-[#0B211A] cursor-pointer"
                          title="Move earlier"
                          aria-label="Move earlier"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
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
