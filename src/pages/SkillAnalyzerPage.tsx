import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRightLeft, Briefcase, FileUp, Plus, Sparkles, X } from 'lucide-react';
import { CategoryBarChart, MatchScoreRing, SkillDistributionDonut } from '../components/charts/SkillCharts';
import { Badge, Button, Card, SectionHeading } from '../components/ui/Primitives';
import { apiRequest } from '../services/api';
import { useAppStore } from '../store/useAppStore';
import type { JobDescriptionItem, SkillAnalysisResult } from '../types';

export function SkillAnalyzerPage() {
  const { user, analyses, latestAnalysis, setLatestAnalysis, setRoadmap, setActiveView, refreshProfile } = useAppStore();
  const [jobs, setJobs] = useState<JobDescriptionItem[]>([]);
  const [selectedJobId, setSelectedJobId] = useState('flipkart-sde1');
  const [companyName, setCompanyName] = useState('Flipkart');
  const [roleTitle, setRoleTitle] = useState('SDE-1 (Software Development Engineer)');
  const [jdText, setJdText] = useState('');
  const [skillInput, setSkillInput] = useState('');
  const [userSkills, setUserSkills] = useState<string[]>(user?.skills || []);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SkillAnalysisResult | null>(latestAnalysis);
  const [compareOpen, setCompareOpen] = useState(false);
  const [compareA, setCompareA] = useState<string>('');
  const [compareB, setCompareB] = useState<string>('');

  useEffect(() => {
    if (user?.skills) setUserSkills(user.skills);
  }, [user?.skills]);

  useEffect(() => {
    apiRequest<{ jobs: JobDescriptionItem[] }>('/skills/jobs')
      .then((res) => {
        const list = res.data.jobs || [];
        setJobs(list);
        const initial = list.find((j) => j.id === 'flipkart-sde1') || list[0];
        if (initial) {
          setSelectedJobId(initial.id);
          setCompanyName(initial.company);
          setRoleTitle(initial.role);
          setJdText(initial.jd_text);
        }
      })
      .catch(() => {});
  }, []);

  const handleSelectJob = (id: string) => {
    setSelectedJobId(id);
    const job = jobs.find((j) => j.id === id);
    if (job) {
      setCompanyName(job.company);
      setRoleTitle(job.role);
      setJdText(job.jd_text);
    }
  };

  const handleAddSkill = () => {
    const trimmed = skillInput.trim();
    if (!trimmed) return;
    if (!userSkills.includes(trimmed)) {
      const next = [...userSkills, trimmed];
      setUserSkills(next);
      apiRequest('/profile/me', { method: 'PUT', body: JSON.stringify({ skills: next }) })
        .then(() => refreshProfile())
        .catch(() => {});
    }
    setSkillInput('');
  };

  const handleRemoveSkill = (skill: string) => {
    const next = userSkills.filter((s) => s !== skill);
    setUserSkills(next);
    apiRequest('/profile/me', { method: 'PUT', body: JSON.stringify({ skills: next }) })
      .then(() => refreshProfile())
      .catch(() => {});
  };

  const handleJdPdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await apiRequest<{ jd_text: string }>('/skills/upload-jd-pdf', { method: 'POST', body: fd });
      setJdText(res.data.jd_text);
      setCompanyName(file.name.replace(/\.pdf$/i, ''));
      setRoleTitle('Uploaded JD Role');
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleAnalyze = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await apiRequest<SkillAnalysisResult>('/skills/analyze', {
        method: 'POST',
        body: JSON.stringify({
          company_name: companyName,
          role_title: roleTitle,
          jd_text: jdText,
          user_skills: userSkills,
        }),
      });
      setResult(res.data);
      setLatestAnalysis(res.data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateRoadmap = async () => {
    if (!result) return;
    setLoading(true);
    try {
      const missingNames = [
        ...result.missing_skills.map((m) => m.name),
        ...result.partial_skills.map((p) => p.name),
      ];
      const res = await apiRequest('/roadmap/generate', {
        method: 'POST',
        body: JSON.stringify({
          target_role: `${result.company_name} ${result.role_title}`,
          missing_skills: missingNames,
          duration_weeks: 8,
          target_date: '2026-08-15',
        }),
      });
      setRoadmap(res.data);
      setActiveView('roadmap');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const itemA = analyses.find((a) => (a.id || a.analysis_id) === compareA) || analyses[0];
  const itemB = analyses.find((a) => (a.id || a.analysis_id) === compareB) || analyses[1];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <SectionHeading
          eyebrow="Offline NLP Engine"
          title="Compare your skills against real JDs"
          highlightWord="real JDs"
          subtitle="Runs locally with TF-IDF, Cosine Similarity, RAKE keyword extraction, and 524 normalized skills."
        />

        {analyses.length >= 2 && (
          <Button variant="outline" size="sm" onClick={() => setCompareOpen((v) => !v)}>
            <ArrowRightLeft className="w-3.5 h-3.5" />
            {compareOpen ? 'Close Comparison' : 'Compare 2 JDs Side-by-Side'}
          </Button>
        )}
      </div>

      {error && (
        <Card className="p-4 bg-[#FF7A29]/20 border-[#0B211A] text-xs font-bold text-[#0B211A]">
          {error}
        </Card>
      )}

      {/* Side-by-side comparison drawer */}
      {compareOpen && itemA && itemB && (
        <Card className="p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-heading text-lg font-bold text-[#0B211A]">Side-by-Side JD Comparison</h2>
            <div className="flex flex-wrap gap-2">
              <select
                value={compareA || (itemA.id || itemA.analysis_id || '')}
                onChange={(e) => setCompareA(e.target.value)}
                className="px-3 py-1.5 rounded-xl border-2 border-[#0B211A] text-xs font-semibold bg-white text-[#0B211A]"
              >
                {analyses.map((a) => (
                  <option key={a.id || a.analysis_id} value={a.id || a.analysis_id}>
                    {a.company_name} — {a.role_title}
                  </option>
                ))}
              </select>
              <select
                value={compareB || (itemB.id || itemB.analysis_id || '')}
                onChange={(e) => setCompareB(e.target.value)}
                className="px-3 py-1.5 rounded-xl border-2 border-[#0B211A] text-xs font-semibold bg-white text-[#0B211A]"
              >
                {analyses.map((a) => (
                  <option key={a.id || a.analysis_id} value={a.id || a.analysis_id}>
                    {a.company_name} — {a.role_title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            {[itemA, itemB].map((item, idx) => (
              <div
                key={idx}
                className="p-5 rounded-2xl bg-[#FFF6E9] border-2 border-[#0B211A] space-y-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-heading font-bold text-lg text-[#0B211A]">{item.company_name}</p>
                    <p className="text-xs text-[#3A3A3A]">{item.role_title}</p>
                  </div>
                  <Badge tone="lime">{item.match_score}% Match</Badge>
                </div>
                <p className="text-xs text-[#3A3A3A]">
                  Est. CTC: <strong className="text-[#0B211A]">{item.salary_range_lpa}</strong> · Badge:{' '}
                  {item.readiness_badge}
                </p>
                <div>
                  <p className="text-xs font-bold text-[#0B211A] mb-1">
                    Missing ({item.missing_skills.length})
                  </p>
                  <p className="text-xs text-[#0B211A]">
                    {item.missing_skills.map((m) => m.name).join(', ') || 'None'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Input Section */}
      <div className="grid lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7 p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-heading text-lg font-bold text-[#0B211A] flex items-center gap-2">
              <Briefcase className="w-4 h-4" />
              1. Pick or Paste Target JD
            </h2>
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border-2 border-[#0B211A] bg-[#FFF6E9] text-xs font-bold text-[#0B211A] hover:bg-[#D6FF3F] cursor-pointer transition-colors">
              <FileUp className="w-3.5 h-3.5" />
              Upload JD PDF
              <input type="file" accept="application/pdf" onChange={handleJdPdfUpload} className="hidden" />
            </label>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0B211A] mb-1.5">
              Choose from 32 Real Indian Campus &amp; Product JDs
            </label>
            <select
              value={selectedJobId}
              onChange={(e) => handleSelectJob(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#0B211A] bg-[#FFF6E9] text-sm font-semibold text-[#0B211A]"
            >
              {jobs.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.company} — {j.role} ({j.salary_min_lpa}–{j.salary_max_lpa} LPA)
                </option>
              ))}
            </select>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#0B211A] mb-1">Company</label>
              <input
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border-2 border-[#0B211A] bg-white text-sm text-[#0B211A]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#0B211A] mb-1">Target Role</label>
              <input
                value={roleTitle}
                onChange={(e) => setRoleTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border-2 border-[#0B211A] bg-white text-sm text-[#0B211A]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0B211A] mb-1">Job Description Text</label>
            <textarea
              rows={6}
              value={jdText}
              onChange={(e) => setJdText(e.target.value)}
              placeholder="Paste any Job Description here..."
              className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#0B211A] bg-white text-sm text-[#0B211A] leading-relaxed focus:outline-none"
            />
          </div>
        </Card>

        {/* User Skills Editor */}
        <Card className="lg:col-span-5 p-6 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <h2 className="font-heading text-lg font-bold text-[#0B211A]">2. Your Current Skillset</h2>
            <p className="text-xs text-[#3A3A3A]">
              Type abbreviations like JS, k8s, or py — our ontology normalizes them automatically.
            </p>
            <div className="flex gap-2">
              <input
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSkill())}
                placeholder="Add skill (e.g., Docker, Kafka, React)..."
                className="flex-1 px-3.5 py-2 rounded-xl border-2 border-[#0B211A] bg-white text-sm text-[#0B211A]"
              />
              <Button type="button" variant="primary" size="sm" onClick={handleAddSkill}>
                <Plus className="w-4 h-4" /> Add
              </Button>
            </div>

            <div className="flex flex-wrap gap-2 max-h-56 overflow-y-auto pt-1">
              {userSkills.map((sk) => (
                <motion.span
                  key={sk}
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#FFF6E9] border-2 border-[#0B211A] text-xs font-bold text-[#0B211A]"
                >
                  {sk}
                  <button
                    onClick={() => handleRemoveSkill(sk)}
                    className="text-[#3A3A3A] hover:text-[#FF7A29] cursor-pointer"
                    aria-label={`Remove ${sk}`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </motion.span>
              ))}
            </div>
          </div>

          <Button
            variant="lime"
            size="lg"
            onClick={handleAnalyze}
            disabled={loading}
            className="w-full"
          >
            <Sparkles className="w-4 h-4" />
            {loading ? 'Running Offline NLP Engine...' : 'Run Skill-Gap Analysis'}
          </Button>
        </Card>
      </div>

      {/* Results Visuals */}
      {result && (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="space-y-6"
        >
          <div className="grid md:grid-cols-12 gap-6">
            <Card className="md:col-span-4 p-6 flex flex-col items-center justify-center text-center gap-3">
              <MatchScoreRing score={result.match_score} size={150} label="Overall Match" />
              <div>
                <Badge tone="lime" className="mb-1.5">
                  {result.readiness_badge}
                </Badge>
                <p className="text-xs text-[#3A3A3A] mt-0.5 tabular-nums font-mono">
                  TF-IDF Cosine: {result.cosine_similarity}% · {result.salary_range_lpa}
                </p>
              </div>
              <Button variant="primary" size="sm" className="w-full mt-2" onClick={handleGenerateRoadmap}>
                <Sparkles className="w-3.5 h-3.5 text-[#D6FF3F]" />
                Build 8-Week Roadmap
              </Button>
            </Card>

            <Card className="md:col-span-4 p-6">
              <h3 className="font-heading text-base font-bold text-[#0B211A] mb-4">
                Skill Coverage Split
              </h3>
              <SkillDistributionDonut
                matched={result.matched_skills.length}
                partial={result.partial_skills.length}
                missing={result.missing_skills.length}
              />
            </Card>

            <Card className="md:col-span-4 p-6">
              <h3 className="font-heading text-base font-bold text-[#0B211A] mb-4">
                Category Breakdown
              </h3>
              <CategoryBarChart categories={result.category_breakdown} />
            </Card>
          </div>

          {/* Animated Skill Badges: Matched / Partial / Missing */}
          <div className="grid md:grid-cols-3 gap-6">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-heading text-base font-bold text-[#0B211A]">
                  Matched Skills
                </h3>
                <Badge tone="lime">{result.matched_skills.length}</Badge>
              </div>
              <div className="flex flex-wrap gap-2">
                {result.matched_skills.map((s, idx) => (
                  <motion.span
                    key={s.name}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.03 }}
                    className="px-3 py-1.5 rounded-lg bg-[#D6FF3F]/60 border-2 border-[#0B211A] text-xs font-bold text-[#0B211A]"
                  >
                    {s.name}
                  </motion.span>
                ))}
                {result.matched_skills.length === 0 && (
                  <p className="text-xs text-[#3A3A3A]">No direct skill matches yet—add your core stack above.</p>
                )}
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-heading text-base font-bold text-[#0B211A]">
                  Partial / Adjacent
                </h3>
                <Badge tone="violet">{result.partial_skills.length}</Badge>
              </div>
              <div className="space-y-2.5">
                {result.partial_skills.map((s, idx) => (
                  <motion.div
                    key={s.name}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.04 }}
                    className="p-2.5 rounded-xl bg-[#FFF6E9] border-2 border-[#0B211A]/25"
                  >
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-[#0B211A]">{s.name}</span>
                      <span className="font-mono text-[#0B211A] font-bold">{s.priority}</span>
                    </div>
                    <p className="text-[11px] text-[#3A3A3A]">Adjacent via {s.matched_via}</p>
                  </motion.div>
                ))}
                {result.partial_skills.length === 0 && (
                  <p className="text-xs text-[#3A3A3A]">No adjacent matches flagged for this JD.</p>
                )}
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-heading text-base font-bold text-[#0B211A]">
                  Missing Priority Gaps
                </h3>
                <Badge tone="orange">{result.missing_skills.length}</Badge>
              </div>
              <div className="space-y-2.5">
                {result.missing_skills.map((s, idx) => (
                  <motion.div
                    key={s.name}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.04 }}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-[#FFF6E9] border-2 border-[#0B211A]/25 text-xs"
                  >
                    <div>
                      <p className="font-bold text-[#0B211A]">{s.name}</p>
                      <p className="text-[11px] text-[#3A3A3A]">{s.category}</p>
                    </div>
                    <Badge tone={s.priority === 'High' ? 'orange' : 'sand'}>{s.priority}</Badge>
                  </motion.div>
                ))}
                {result.missing_skills.length === 0 && (
                  <p className="text-xs text-[#3A3A3A]">Awesome! You match every extracted skill in this JD.</p>
                )}
              </div>
            </Card>
          </div>

          {/* Saved History */}
          {analyses.length > 0 && (
            <Card className="p-6">
              <h3 className="font-heading text-base font-bold text-[#0B211A] mb-3">
                Recent Saved Analyses
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead>
                    <tr className="border-b-2 border-[#0B211A] text-xs text-[#3A3A3A]">
                      <th className="py-2 pr-4">Company &amp; Role</th>
                      <th className="py-2 pr-4 text-right">Match %</th>
                      <th className="py-2 pr-4">Readiness</th>
                      <th className="py-2 text-right">Missing Count</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analyses.slice(0, 6).map((a, i) => (
                      <tr
                        key={a.id || a.analysis_id || i}
                        onClick={() => setResult(a)}
                        className="border-b border-[#0B211A]/15 hover:bg-[#D6FF3F]/25 cursor-pointer transition-colors"
                      >
                        <td className="py-2.5 pr-4 font-semibold text-[#0B211A]">
                          {a.company_name} · {a.role_title}
                        </td>
                        <td className="py-2.5 pr-4 text-right font-mono font-bold tabular-nums text-[#0B211A]">
                          {a.match_score}%
                        </td>
                        <td className="py-2.5 pr-4 text-xs text-[#3A3A3A]">{a.readiness_badge}</td>
                        <td className="py-2.5 text-right font-mono font-bold tabular-nums text-[#0B211A]">
                          {a.missing_skills.length}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </motion.div>
      )}
    </div>
  );
}
