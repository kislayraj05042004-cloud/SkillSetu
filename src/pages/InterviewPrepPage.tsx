import React, { useEffect, useState } from 'react';
import { Check, CheckSquare, Clock, Eye, RefreshCw, Search, Send, Square } from 'lucide-react';
import { Badge, Button, Card, SectionHeading } from '../components/ui/Primitives';
import { apiRequest } from '../services/api';
import { useAppStore } from '../store/useAppStore';
import type { AptitudeQuestion, InterviewQuestion } from '../types';

export function InterviewPrepPage() {
  const { user, refreshProfile, updateUserProgress } = useAppStore();
  const [tab, setTab] = useState<'bank' | 'mock' | 'readiness' | 'aptitude'>('bank');
  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [aptitude, setAptitude] = useState<AptitudeQuestion[]>([]);
  const [companyFilter, setCompanyFilter] = useState('All');
  const [catFilter, setCatFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Mock simulator state
  const [mockQ, setMockQ] = useState<InterviewQuestion | null>(null);
  const [mockAnswer, setMockAnswer] = useState('');
  const [selfRating, setSelfRating] = useState(4);
  const [revealIdeal, setRevealIdeal] = useState(false);
  const [mockHistory, setMockHistory] = useState<any[]>([]);
  const [mockSavedMsg, setMockSavedMsg] = useState<string | null>(null);

  // Aptitude timer state
  const [aptAnswers, setAptAnswers] = useState<Record<string, number>>({});
  const [aptSubmitted, setAptSubmitted] = useState(false);
  const [aptSeconds, setAptSeconds] = useState(900);

  const fetchBank = async () => {
    const res = await apiRequest<{ total: number; questions: InterviewQuestion[]; aptitude: AptitudeQuestion[] }>(
      `/interviews/bank?company=${encodeURIComponent(companyFilter)}&category=${encodeURIComponent(catFilter)}&search=${encodeURIComponent(search)}`
    );
    setQuestions(res.data.questions || []);
    setAptitude(res.data.aptitude || []);
    if (!mockQ && res.data.questions.length > 0) {
      setMockQ(res.data.questions[0]);
    }
  };

  useEffect(() => {
    fetchBank();
  }, [companyFilter, catFilter, search]);

  useEffect(() => {
    apiRequest<{ attempts: any[] }>('/interviews/mock-attempts')
      .then((res) => setMockHistory(res.data.attempts || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (tab !== 'aptitude' || aptSubmitted) return;
    const t = setInterval(() => setAptSeconds((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [tab, aptSubmitted]);

  const pickRandomMock = () => {
    if (questions.length === 0) return;
    const rnd = questions[Math.floor(Math.random() * questions.length)];
    setMockQ(rnd);
    setMockAnswer('');
    setRevealIdeal(false);
    setMockSavedMsg(null);
  };

  const handleSaveMock = async () => {
    if (!mockQ) return;
    try {
      const res = await apiRequest('/interviews/mock-attempts', {
        method: 'POST',
        body: JSON.stringify({
          company: mockQ.company,
          question_id: mockQ.id,
          question_text: mockQ.question,
          user_answer: mockAnswer,
          self_rating: selfRating,
        }),
      });
      setMockHistory((prev) => [res.data.entry, ...prev]);
      updateUserProgress(res.data.xp, res.data.level);
      setMockSavedMsg('Mock answer saved (+35 XP)! Compare with the model answer below.');
      setRevealIdeal(true);
    } catch (err: any) {
      setMockSavedMsg(err.message);
    }
  };

  const toggleChecklist = async (key: keyof NonNullable<typeof user>['readiness_checklist']) => {
    if (!user) return;
    const updated = { ...user.readiness_checklist, [key]: !user.readiness_checklist[key] };
    await apiRequest('/profile/me', {
      method: 'PUT',
      body: JSON.stringify({ readiness_checklist: updated }),
    });
    await refreshProfile();
  };

  const checklistItems = [
    { key: 'ats_done' as const, label: 'Resume ATS Score >= 80% (1-page quantified impact bullets)', score: '92/100' },
    { key: 'linkedin_done' as const, label: 'LinkedIn Profile Score (Headline, Projects, Featured Links)', score: '88/100' },
    { key: 'github_done' as const, label: 'GitHub Portfolio (Pinned Repos with clean README & Live Demo)', score: 'Verified' },
    { key: 'projects_done' as const, label: '2 Deployed Full-Stack / Domain Projects ready for deep-dive', score: '2/2' },
    { key: 'mock_done' as const, label: 'At least 1 Timed Mock Interview & Self-Rating Completed', score: 'Ready' },
  ];

  const companies = [
    'All',
    'TCS',
    'Infosys',
    'Flipkart',
    'Amazon',
    'Razorpay',
    'Zeta',
    'Swiggy',
    'Zomato',
    'CRED',
    'Microsoft',
    'Deloitte',
    'Zoho',
  ];
  const aptCorrect = aptitude.filter((q) => aptAnswers[q.id] === q.correctIndex).length;

  return (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="Interview & Aptitude Studio"
        title="Sharpen your answers before Day-1"
        highlightWord="Day-1"
        subtitle="210+ HR & Technical Q&As, interactive mock simulator, readiness checklist, and timed aptitude drills."
      />

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1.5 rounded-2xl bg-white border-2 border-[#0B211A] shadow-[4px_4px_0px_#0B211A] w-fit">
        {[
          { id: 'bank', label: `Q&A Bank (${questions.length})` },
          { id: 'mock', label: 'Mock Simulator' },
          { id: 'readiness', label: 'Readiness Checklist' },
          { id: 'aptitude', label: 'Aptitude Drills' },
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => setTab(item.id as any)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
              tab === item.id ? 'bg-[#0B211A] text-[#D6FF3F]' : 'text-[#0B211A] hover:bg-[#FFF6E9]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* TAB 1: 210+ Q&A Bank */}
      {tab === 'bank' && (
        <div className="space-y-4">
          <Card className="p-5 flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-[#5A5A4A] absolute left-3.5 top-2.5" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search questions (e.g., ACID, HashMap, Kafka, Leadership)..."
                className="w-full pl-9 pr-3.5 py-2 rounded-xl border-2 border-[#0B211A] bg-white text-sm text-[#0B211A]"
              />
            </div>

            <select
              value={companyFilter}
              onChange={(e) => setCompanyFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border-2 border-[#0B211A] text-xs font-bold bg-white text-[#0B211A]"
            >
              {companies.map((c) => (
                <option key={c} value={c}>
                  Company: {c}
                </option>
              ))}
            </select>

            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border-2 border-[#0B211A] text-xs font-bold bg-white text-[#0B211A]"
            >
              {['All', 'Technical', 'HR', 'System Design', 'Behavioral'].map((cat) => (
                <option key={cat} value={cat}>
                  Type: {cat}
                </option>
              ))}
            </select>
          </Card>

          <div className="space-y-3">
            {questions.slice(0, 40).map((q) => {
              const open = expandedId === q.id;
              return (
                <Card key={q.id} className="p-5">
                  <button
                    onClick={() => setExpandedId(open ? null : q.id)}
                    className="w-full text-left flex items-start justify-between gap-4 cursor-pointer"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <Badge tone="lime">{q.company}</Badge>
                        <Badge tone="sand">{q.category}</Badge>
                        <span className="text-[#5A5A4A] font-medium">{q.difficulty}</span>
                      </div>
                      <p className="font-heading font-bold text-base text-[#0B211A]">{q.question}</p>
                    </div>
                    <Badge tone="forest">{open ? 'Hide' : 'Answer'}</Badge>
                  </button>
                  {open && (
                    <div className="mt-3 pt-3 border-t-2 border-[#0B211A]/15 text-sm text-[#0B211A] leading-relaxed">
                      <strong>Ideal Answer Guide:</strong> {q.idealAnswer}
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: Mock Simulator */}
      {tab === 'mock' && mockQ && (
        <div className="grid lg:grid-cols-12 gap-6">
          <Card className="lg:col-span-7 p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Badge tone="lime">{mockQ.company}</Badge>
                <Badge tone="sand">{mockQ.category}</Badge>
                <span className="text-xs font-semibold text-[#5A5A4A]">{mockQ.difficulty}</span>
              </div>
              <Button variant="outline" size="sm" onClick={pickRandomMock}>
                <RefreshCw className="w-3.5 h-3.5" />
                Next Question
              </Button>
            </div>

            <h2 className="font-heading text-xl font-bold text-[#0B211A]">{mockQ.question}</h2>

            <textarea
              rows={6}
              value={mockAnswer}
              onChange={(e) => setMockAnswer(e.target.value)}
              placeholder="Write your structured answer here (use STAR for behavioral or tradeoffs for technical)..."
              className="w-full p-3.5 rounded-xl border-2 border-[#0B211A] bg-white text-sm text-[#0B211A] leading-relaxed focus:outline-none"
            />

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs">
                <span className="font-bold text-[#0B211A]">Self-Rating:</span>
                {[1, 2, 3, 4, 5].map((r) => (
                  <button
                    key={r}
                    onClick={() => setSelfRating(r)}
                    className={`w-8 h-8 rounded-lg border-2 border-[#0B211A] font-mono font-bold cursor-pointer ${
                      selfRating === r ? 'bg-[#0B211A] text-[#D6FF3F]' : 'bg-[#FFF6E9] text-[#0B211A]'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap gap-2">
                <Button variant="outline" size="sm" onClick={() => setRevealIdeal((v) => !v)}>
                  <Eye className="w-3.5 h-3.5" />
                  {revealIdeal ? 'Hide Model' : 'Compare Model'}
                </Button>
                <Button variant="lime" size="sm" onClick={handleSaveMock}>
                  <Send className="w-3.5 h-3.5" />
                  Save Answer
                </Button>
              </div>
            </div>

            {mockSavedMsg && (
              <p className="text-xs font-bold text-[#0B211A] bg-[#D6FF3F] border-2 border-[#0B211A] p-3 rounded-xl">
                {mockSavedMsg}
              </p>
            )}

            {revealIdeal && (
              <div className="p-4 rounded-xl bg-[#FFF6E9] border-2 border-[#0B211A] text-sm text-[#0B211A]">
                <strong>Model Answer:</strong> {mockQ.idealAnswer}
              </div>
            )}
          </Card>

          <Card className="lg:col-span-5 p-6 space-y-3">
            <h3 className="font-heading text-base font-bold text-[#0B211A]">Your Mock Answer Log</h3>
            {mockHistory.length === 0 ? (
              <p className="text-xs text-[#5A5A4A]">
                Save your first mock interview answer to start building confidence tracking.
              </p>
            ) : (
              <div className="space-y-3 max-h-[380px] overflow-y-auto">
                {mockHistory.map((h, i) => (
                  <div
                    key={h.id || i}
                    className="p-3.5 rounded-xl bg-[#FFF6E9] border-2 border-[#0B211A]/25 space-y-1"
                  >
                    <div className="flex justify-between text-xs text-[#5A5A4A]">
                      <span className="font-bold text-[#0B211A]">{h.company}</span>
                      <Badge tone="lime">Rating: {h.self_rating}/5</Badge>
                    </div>
                    <p className="text-xs font-bold text-[#0B211A]">{h.question_text}</p>
                    <p className="text-xs text-[#5A5A4A] line-clamp-2">{h.user_answer}</p>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}

      {/* TAB 3: Placement Readiness Checklist */}
      {tab === 'readiness' && user && (
        <Card className="p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-heading text-lg font-bold text-[#0B211A]">
                Placement Readiness Checklist
              </h2>
              <p className="text-xs text-[#5A5A4A]">
                Tick off each verified milestone before Day-1 campus drives begin.
              </p>
            </div>
            <Badge tone="lime">
              {Object.values(user.readiness_checklist || {}).filter(Boolean).length}/5 Ready
            </Badge>
          </div>

          <div className="space-y-3">
            {checklistItems.map((item) => {
              const checked = Boolean(user.readiness_checklist?.[item.key]);
              return (
                <button
                  key={item.key}
                  onClick={() => toggleChecklist(item.key)}
                  className={`w-full p-4 rounded-2xl border-2 border-[#0B211A] flex items-center justify-between gap-4 text-left transition-colors cursor-pointer ${
                    checked ? 'bg-[#D6FF3F]/45' : 'bg-[#FFF6E9] hover:bg-white'
                  }`}
                >
                  <span className="flex items-center gap-3 text-sm font-semibold text-[#0B211A]">
                    {checked ? (
                      <CheckSquare className="w-5 h-5 text-[#0B211A] shrink-0" />
                    ) : (
                      <Square className="w-5 h-5 text-[#5A5A4A] shrink-0" />
                    )}
                    {item.label}
                  </span>
                  <Badge tone={checked ? 'forest' : 'sand'}>{item.score}</Badge>
                </button>
              );
            })}
          </div>
        </Card>
      )}

      {/* TAB 4: Aptitude Drills */}
      {tab === 'aptitude' && (
        <div className="space-y-4">
          <Card className="p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-heading text-lg font-bold text-[#0B211A]">
                Timed Aptitude Section (Quant · Logical · Verbal)
              </h2>
              <p className="text-xs text-[#5A5A4A]">
                15 curated campus placement questions with step-by-step solutions
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#0B211A] text-[#D6FF3F] border-2 border-[#0B211A] font-mono text-xs font-bold tabular-nums">
                <Clock className="w-3.5 h-3.5 text-[#FF7A29]" />
                {Math.floor(aptSeconds / 60)}:{String(aptSeconds % 60).padStart(2, '0')}
              </span>
              {!aptSubmitted ? (
                <Button variant="lime" size="sm" onClick={() => setAptSubmitted(true)}>
                  Check Score
                </Button>
              ) : (
                <Badge tone="lime">
                  {aptCorrect}/{aptitude.length} Correct
                </Badge>
              )}
            </div>
          </Card>

          <div className="space-y-3">
            {aptitude.map((q, idx) => (
              <Card key={q.id} className="p-5 space-y-3">
                <div className="flex items-center gap-2 text-xs">
                  <Badge tone="sand">Q{idx + 1}</Badge>
                  <span className="font-bold text-[#0B211A]">{q.section}</span>
                </div>
                <p className="text-sm font-semibold text-[#0B211A]">{q.question}</p>
                <div className="grid sm:grid-cols-2 gap-2">
                  {q.options.map((opt, oi) => {
                    const selected = aptAnswers[q.id] === oi;
                    const right = oi === q.correctIndex;
                    let cls = 'border-[#0B211A] bg-[#FFF6E9] text-[#0B211A]';
                    if (aptSubmitted && right) cls = 'border-[#0B211A] bg-[#D6FF3F] text-[#0B211A] font-bold';
                    else if (aptSubmitted && selected && !right)
                      cls = 'border-[#0B211A] bg-[#FF7A29]/35 text-[#0B211A]';
                    else if (selected) cls = 'border-[#0B211A] bg-[#0B211A] text-[#D6FF3F] font-bold';
                    return (
                      <button
                        key={oi}
                        onClick={() => setAptAnswers((p) => ({ ...p, [q.id]: oi }))}
                        className={`px-3.5 py-2 rounded-xl border-2 text-left text-xs sm:text-sm cursor-pointer ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {aptSubmitted && (
                  <p className="text-xs text-[#0B211A] bg-[#FFF6E9] p-3 rounded-xl border-2 border-[#0B211A]/20">
                    <Check className="w-3.5 h-3.5 inline mr-1" />
                    {q.explanation}
                  </p>
                )}
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
