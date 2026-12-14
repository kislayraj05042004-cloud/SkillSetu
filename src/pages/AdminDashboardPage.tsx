import React, { useEffect, useState } from 'react';
import { Briefcase, ClipboardList, Download, Search, Upload, Users } from 'lucide-react';
import { Badge, Button, Card, CountUpNumber, SectionHeading } from '../components/ui/Primitives';
import { apiRequest } from '../services/api';
import { useAppStore } from '../store/useAppStore';

export function AdminDashboardPage() {
  const { user } = useAppStore();
  const [analytics, setAnalytics] = useState<any>(null);
  const [students, setStudents] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Post Job Form
  const [jobCompany, setJobCompany] = useState('');
  const [jobRole, setJobRole] = useState('');
  const [salaryMin, setSalaryMin] = useState(8);
  const [salaryMax, setSalaryMax] = useState(14);
  const [minCgpa, setMinCgpa] = useState(7.0);
  const [jobJd, setJobJd] = useState('');

  // Custom Assessment Form
  const [assessTitle, setAssessTitle] = useState('');
  const [assessPattern, setAssessPattern] = useState('TCS NQT');
  const [assessDuration, setAssessDuration] = useState(60);

  const loadAdminData = async () => {
    try {
      const [anaRes, stuRes] = await Promise.all([
        apiRequest('/admin/analytics'),
        apiRequest(`/admin/students?search=${encodeURIComponent(search)}`),
      ]);
      setAnalytics(anaRes.data);
      setStudents(stuRes.data.students || []);
    } catch (err: any) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, [search]);

  if (!user || (user.role !== 'PLACEMENT_OFFICER' && user.role !== 'ADMIN')) {
    return (
      <Card className="p-8 text-center">
        <Badge tone="orange" className="mb-3">
          403 Forbidden
        </Badge>
        <h2 className="font-heading text-xl font-bold text-[#0B211A]">Placement Officer Access Only</h2>
        <p className="text-sm text-[#5A5A4A] mt-2">
          Your current student account cannot access Placement Cell administrative APIs.
        </p>
      </Card>
    );
  }

  const handleBulkCsv = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await apiRequest<{ created: number }>('/admin/students/bulk-csv', { method: 'POST', body: fd });
      setNotice(`Imported ${res.data.created} students into batch directory.`);
      loadAdminData();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleDownloadSampleCsv = () => {
    const csv = [
      'full_name,email,college,branch,graduation_year,cgpa,skills',
      'Vikram Rao,vikram.rao@nit.edu.in,NIT Trichy,CSE,2026,8.4,Java;Spring Boot;SQL;Docker',
      'Sneha Iyer,sneha.iyer@nit.edu.in,NIT Trichy,IT,2026,8.9,Python;FastAPI;React;PostgreSQL',
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sample_students_bulk.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportReport = async () => {
    try {
      const res = await apiRequest<string>('/admin/export-csv');
      const blob = new Blob([res.data], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'skillsetu_placement_report.csv';
      a.click();
      URL.revokeObjectURL(url);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handlePostJob = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await apiRequest('/admin/jobs', {
        method: 'POST',
        body: JSON.stringify({
          company: jobCompany,
          role: jobRole,
          salary_min_lpa: salaryMin,
          salary_max_lpa: salaryMax,
          min_cgpa: minCgpa,
          jd_text: jobJd,
        }),
      });
      setNotice(`Posted campus job: ${jobCompany} — ${jobRole}. Now live in Student Skill Analyzer!`);
      setJobCompany('');
      setJobRole('');
      setJobJd('');
      loadAdminData();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleCreateAssessment = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await apiRequest('/admin/assessments', {
        method: 'POST',
        body: JSON.stringify({
          title: assessTitle,
          company_pattern: assessPattern,
          duration_minutes: assessDuration,
          question_ids: ['mcq-1', 'mcq-2', 'code-1'],
        }),
      });
      setNotice(`Published custom assessment: ${assessTitle}`);
      setAssessTitle('');
      loadAdminData();
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <SectionHeading
          eyebrow="Training & Placement Cell"
          title="Campus Batch Analytics & Console"
          highlightWord="Analytics"
          subtitle="Track batch skill gaps, onboard students via CSV, publish drives, and export placement readiness reports."
        />

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={handleDownloadSampleCsv}>
            Sample CSV
          </Button>
          <label className="nb-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#D6FF3F] text-[#0B211A] border-2 border-[#0B211A] shadow-[3px_3px_0px_#0B211A] text-xs font-bold cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            Bulk Upload CSV
            <input type="file" accept=".csv" onChange={handleBulkCsv} className="hidden" />
          </label>
          <Button variant="primary" size="sm" onClick={handleExportReport}>
            <Download className="w-3.5 h-3.5 text-[#D6FF3F]" />
            Export Report CSV
          </Button>
        </div>
      </div>

      {notice && (
        <Card tone="lime" className="p-3.5 text-xs font-bold text-[#0B211A]">
          {notice}
        </Card>
      )}
      {error && (
        <Card className="p-3.5 bg-[#FF7A29]/25 text-xs font-bold text-[#0B211A]">
          {error}
        </Card>
      )}

      {/* KPI Metrics */}
      {analytics && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card lift className="p-5">
            <p className="text-xs font-semibold text-[#5A5A4A]">Total Enrolled Students</p>
            <CountUpNumber
              value={analytics.total_students}
              className="font-heading text-3xl font-bold text-[#0B211A] mt-1 block"
            />
          </Card>
          <Card lift className="p-5">
            <p className="text-xs font-semibold text-[#5A5A4A]">Average JD Match %</p>
            <CountUpNumber
              value={analytics.avg_match_percent}
              suffix="%"
              className="font-heading text-3xl font-bold text-[#0B211A] mt-1 block"
            />
          </Card>
          <Card tone="lime" lift className="p-5">
            <p className="text-xs font-bold text-[#0B211A]">Placement Ready Batch %</p>
            <CountUpNumber
              value={analytics.placement_ready_percent}
              suffix="%"
              className="font-heading text-3xl font-bold text-[#0B211A] mt-1 block"
            />
          </Card>
          <Card tone="forest" lift className="p-5">
            <p className="text-xs font-semibold text-[#FFF6E9]/75">Top Missing Skill in Batch</p>
            <p className="font-heading text-xl font-bold text-[#FF7A29] mt-2 truncate">
              {analytics.top_skill_gaps?.[0]?.skill || 'Low-Level Design'}
            </p>
          </Card>
        </div>
      )}

      {/* Top Skill Gaps + Post Job + Create Assessment */}
      <div className="grid lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-4 p-6 space-y-4">
          <h2 className="font-heading text-base font-bold text-[#0B211A]">Top College-Wide Skill Gaps</h2>
          <div className="space-y-3">
            {(analytics?.top_skill_gaps || []).map((g: any) => (
              <div key={g.skill} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-bold text-[#0B211A]">{g.skill}</span>
                  <span className="font-mono text-[#5A5A4A] tabular-nums">{g.count} students</span>
                </div>
                <div className="h-2.5 rounded-full bg-[#FFF6E9] border border-[#0B211A] overflow-hidden">
                  <div
                    className="h-full bg-[#FF7A29] rounded-full"
                    style={{ width: `${Math.min(100, g.count * 25)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <form onSubmit={handlePostJob} className="lg:col-span-4">
          <Card className="p-6 space-y-3 h-full">
            <h2 className="font-heading text-base font-bold text-[#0B211A] flex items-center gap-2">
              <Briefcase className="w-4 h-4" />
              Post Campus Drive JD
            </h2>
            <div className="grid grid-cols-2 gap-2">
              <input
                required
                value={jobCompany}
                onChange={(e) => setJobCompany(e.target.value)}
                placeholder="Company (e.g. Juspay)"
                className="px-3 py-2 rounded-xl border-2 border-[#0B211A] bg-white text-xs text-[#0B211A]"
              />
              <input
                required
                value={jobRole}
                onChange={(e) => setJobRole(e.target.value)}
                placeholder="Role (e.g. SDE Intern)"
                className="px-3 py-2 rounded-xl border-2 border-[#0B211A] bg-white text-xs text-[#0B211A]"
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <input
                type="number"
                value={salaryMin}
                onChange={(e) => setSalaryMin(Number(e.target.value))}
                placeholder="Min LPA"
                className="px-2.5 py-2 rounded-xl border-2 border-[#0B211A] bg-white text-xs tabular-nums text-[#0B211A]"
              />
              <input
                type="number"
                value={salaryMax}
                onChange={(e) => setSalaryMax(Number(e.target.value))}
                placeholder="Max LPA"
                className="px-2.5 py-2 rounded-xl border-2 border-[#0B211A] bg-white text-xs tabular-nums text-[#0B211A]"
              />
              <input
                type="number"
                step="0.5"
                value={minCgpa}
                onChange={(e) => setMinCgpa(Number(e.target.value))}
                placeholder="Min CGPA"
                className="px-2.5 py-2 rounded-xl border-2 border-[#0B211A] bg-white text-xs tabular-nums text-[#0B211A]"
              />
            </div>
            <textarea
              required
              rows={3}
              value={jobJd}
              onChange={(e) => setJobJd(e.target.value)}
              placeholder="Paste required skills & JD text..."
              className="w-full px-3 py-2 rounded-xl border-2 border-[#0B211A] bg-white text-xs text-[#0B211A]"
            />
            <Button type="submit" variant="primary" size="sm" className="w-full">
              Publish Campus Job
            </Button>
          </Card>
        </form>

        <form onSubmit={handleCreateAssessment} className="lg:col-span-4">
          <Card className="p-6 space-y-3 h-full flex flex-col justify-between">
            <div className="space-y-3">
              <h2 className="font-heading text-base font-bold text-[#0B211A] flex items-center gap-2">
                <ClipboardList className="w-4 h-4" />
                Create Custom Assessment
              </h2>
              <input
                required
                value={assessTitle}
                onChange={(e) => setAssessTitle(e.target.value)}
                placeholder="Assessment Title (e.g. NIT Phase-1 Mock)"
                className="w-full px-3 py-2 rounded-xl border-2 border-[#0B211A] bg-white text-xs text-[#0B211A]"
              />
              <select
                value={assessPattern}
                onChange={(e) => setAssessPattern(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border-2 border-[#0B211A] text-xs bg-white text-[#0B211A]"
              >
                <option value="TCS NQT">TCS NQT Pattern</option>
                <option value="Accenture">Accenture Pattern</option>
                <option value="Flipkart">Flipkart Machine Coding</option>
                <option value="Amazon">Amazon OA Pattern</option>
              </select>
              <div>
                <label className="block text-[11px] font-bold text-[#0B211A] mb-1">
                  Duration (Minutes)
                </label>
                <input
                  type="number"
                  value={assessDuration}
                  onChange={(e) => setAssessDuration(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border-2 border-[#0B211A] bg-white text-xs tabular-nums text-[#0B211A]"
                />
              </div>
            </div>
            <Button type="submit" variant="lime" size="sm" className="w-full">
              Publish Custom Test
            </Button>
          </Card>
        </form>
      </div>

      {/* Student Directory */}
      <Card className="p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-heading text-lg font-bold text-[#0B211A] flex items-center gap-2">
            <Users className="w-4 h-4" />
            Manage Students ({students.length})
          </h2>
          <div className="relative w-64">
            <Search className="w-4 h-4 text-[#5A5A4A] absolute left-3 top-2.5" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter name, branch, email..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border-2 border-[#0B211A] bg-white text-xs text-[#0B211A]"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b-2 border-[#0B211A] text-xs text-[#5A5A4A]">
                <th className="py-2 pr-4">Student</th>
                <th className="py-2 pr-4">College &amp; Branch</th>
                <th className="py-2 pr-4 text-right">CGPA</th>
                <th className="py-2 pr-4 text-right">Level / XP</th>
                <th className="py-2">Top Skills</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s.id} className="border-b border-[#0B211A]/15 hover:bg-[#FFF6E9]">
                  <td className="py-3 pr-4">
                    <p className="font-bold text-[#0B211A]">{s.full_name}</p>
                    <p className="text-xs text-[#5A5A4A]">{s.email}</p>
                  </td>
                  <td className="py-3 pr-4 text-xs text-[#0B211A]">
                    {s.college} · {s.branch} ({s.graduation_year})
                  </td>
                  <td className="py-3 pr-4 text-right font-mono font-bold tabular-nums text-[#0B211A]">
                    {Number(s.cgpa).toFixed(1)}
                  </td>
                  <td className="py-3 pr-4 text-right font-mono text-xs font-bold tabular-nums text-[#0B211A]">
                    Lv.{s.level} · {s.xp} XP
                  </td>
                  <td className="py-3 text-xs text-[#5A5A4A] max-w-xs truncate">
                    {(s.skills || []).join(', ')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
