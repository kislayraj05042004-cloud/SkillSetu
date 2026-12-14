import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Award,
  CheckCircle2,
  Clock,
  Maximize2,
  Play,
  ShieldAlert,
  Terminal,
  XCircle,
} from 'lucide-react';
import { AssessmentSkeleton, Badge, Button, Card, SectionHeading } from '../components/ui/Primitives';
import { apiRequest } from '../services/api';
import { useAppStore } from '../store/useAppStore';
import type { CodingProblem, MCQQuestion } from '../types';
import { exportAssessmentCertificatePdf } from '../utils/pdfExport';

type TestMode = 'Practice' | 'Timed Mock (60 min)' | 'Company Specific';

export function AssessmentPage() {
  const { user, updateUserProgress } = useAppStore();
  const [mode, setMode] = useState<TestMode>('Practice');
  const [companyPattern, setCompanyPattern] = useState('All');
  const [mcqs, setMcqs] = useState<MCQQuestion[]>([]);
  const [codingProblems, setCodingProblems] = useState<CodingProblem[]>([]);
  const [loadingBank, setLoadingBank] = useState(true);
  const [activeTab, setActiveTab] = useState<'mcqs' | 'coding'>('mcqs');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [selectedCodeIdx, setSelectedCodeIdx] = useState(0);
  const [language, setLanguage] = useState<'python' | 'java' | 'cpp'>('python');
  const [codeMap, setCodeMap] = useState<Record<string, string>>({});
  const [runOutput, setRunOutput] = useState<any>(null);
  const [runningCode, setRunningCode] = useState(false);

  // Anti-cheat & timer state
  const [testActive, setTestActive] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(3600);
  const [tabSwitches, setTabSwitches] = useState(0);
  const [tabWarning, setTabWarning] = useState(false);
  const [submittedResult, setSubmittedResult] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);

  const loadQuestions = async (selectedMode = mode, pattern = companyPattern) => {
    setLoadingBank(true);
    try {
      const res = await apiRequest<{ mcqs: MCQQuestion[]; coding_problems: CodingProblem[] }>(
        `/assessments/questions?company=${encodeURIComponent(pattern)}&mode=${encodeURIComponent(selectedMode)}`
      );
      const loadedMcqs = selectedMode === 'Timed Mock (60 min)' ? res.data.mcqs.slice(0, 15) : res.data.mcqs.slice(0, 20);
      const loadedCode = res.data.coding_problems.slice(0, 5);
      setMcqs(loadedMcqs);
      setCodingProblems(loadedCode);
      const initCode: Record<string, string> = {};
      loadedCode.forEach((p) => {
        initCode[`${p.id}:python`] = p.starterCode.python;
        initCode[`${p.id}:java`] = p.starterCode.java;
        initCode[`${p.id}:cpp`] = p.starterCode.cpp;
      });
      setCodeMap(initCode);
      setRunOutput(null);
      setSubmittedResult(null);
    } finally {
      setLoadingBank(false);
    }
  };

  useEffect(() => {
    loadQuestions();
    apiRequest<{ attempts: any[] }>('/assessments/history')
      .then((res) => setHistory(res.data.attempts || []))
      .catch(() => {});
  }, []);

  // Anti-cheat Tab Switch Detection
  useEffect(() => {
    if (!testActive) return;
    const onVisibility = () => {
      if (document.hidden) {
        setTabSwitches((c) => c + 1);
        setTabWarning(true);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [testActive]);

  // Countdown timer
  useEffect(() => {
    if (!testActive) return;
    const id = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(id);
          handleSubmitTest();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [testActive]);

  const startAssessment = () => {
    setAnswers({});
    setTabSwitches(0);
    setTabWarning(false);
    setSubmittedResult(null);
    setSecondsLeft(mode === 'Timed Mock (60 min)' ? 3600 : 1800);
    setTestActive(true);
    loadQuestions(mode, companyPattern);
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const currentProblem = codingProblems[selectedCodeIdx];
  const currentCodeKey = currentProblem ? `${currentProblem.id}:${language}` : '';
  const currentCode = codeMap[currentCodeKey] || '';

  const handleRunCode = async () => {
    if (!currentProblem) return;
    setRunningCode(true);
    try {
      const res = await apiRequest('/assessments/run-code', {
        method: 'POST',
        body: JSON.stringify({ problem_id: currentProblem.id, language, code: currentCode }),
      });
      setRunOutput(res.data);
    } catch {
      /* ignore */
    } finally {
      setRunningCode(false);
    }
  };

  const handleSubmitTest = async () => {
    setTestActive(false);
    const topicStats: Record<string, { correct: number; total: number }> = {};
    let correctCount = 0;

    mcqs.forEach((q) => {
      if (!topicStats[q.topic]) topicStats[q.topic] = { correct: 0, total: 0 };
      topicStats[q.topic].total += 1;
      if (answers[q.id] === q.correctIndex) {
        correctCount += 1;
        topicStats[q.topic].correct += 1;
      }
    });

    const codingBonus = runOutput?.passed_count === runOutput?.total_count && runOutput ? 15 : 0;
    const rawPct = mcqs.length ? (correctCount / mcqs.length) * 85 + codingBonus : 75;
    const finalScore = Math.min(100, Math.round(rawPct));
    const breakdown: Record<string, number> = {};
    Object.entries(topicStats).forEach(([k, v]) => {
      breakdown[k] = Math.round((v.correct / v.total) * 100);
    });

    const durationUsed = (mode === 'Timed Mock (60 min)' ? 3600 : 1800) - secondsLeft;

    try {
      const res = await apiRequest('/assessments/submit', {
        method: 'POST',
        body: JSON.stringify({
          mode,
          company_pattern: companyPattern === 'All' ? 'General SDE' : companyPattern,
          score_percent: finalScore,
          time_taken_seconds: Math.max(45, durationUsed),
          tab_switches: tabSwitches,
          topic_breakdown: breakdown,
        }),
      });
      setSubmittedResult(res.data);
      updateUserProgress(res.data.xp, res.data.level);
      setHistory((prev) => [res.data, ...prev]);
      if (res.data.leveled_up || finalScore >= 75) {
        confetti({ particleCount: 70, spread: 60, origin: { y: 0.65 } });
      }
    } catch {
      /* ignore */
    }
  };

  const fmtTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  if (loadingBank && mcqs.length === 0) {
    return <AssessmentSkeleton />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <SectionHeading
          eyebrow="Coding & CS Sandbox"
          title="Practice like it's test day"
          highlightWord="test day"
          subtitle="55 curated MCQs across DSA, DBMS, OS, OOP & Aptitude plus 20 multi-language coding problems with anti-cheat proctoring."
        />

        <div className="flex flex-wrap items-center gap-2.5">
          {testActive && (
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0B211A] text-[#D6FF3F] border-2 border-[#0B211A] shadow-[3px_3px_0px_#FF7A29] font-mono text-sm font-bold tabular-nums">
              <Clock className="w-4 h-4 text-[#FF7A29]" />
              {fmtTime(secondsLeft)}
            </div>
          )}
          <Button variant="outline" size="sm" onClick={toggleFullscreen}>
            <Maximize2 className="w-3.5 h-3.5" />
            Fullscreen
          </Button>
          {!testActive ? (
            <Button variant="lime" size="sm" onClick={startAssessment}>
              Start Proctored Session
            </Button>
          ) : (
            <Button variant="orange" size="sm" onClick={handleSubmitTest}>
              Submit Assessment
            </Button>
          )}
        </div>
      </div>

      {/* Mode & Company Pattern Selector */}
      <Card className="p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1 p-1 bg-[#FFF6E9] border-2 border-[#0B211A] rounded-xl">
          {(['Practice', 'Timed Mock (60 min)', 'Company Specific'] as TestMode[]).map((m) => (
            <button
              key={m}
              onClick={() => {
                setMode(m);
                loadQuestions(m, companyPattern);
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                mode === m ? 'bg-[#0B211A] text-[#D6FF3F]' : 'text-[#0B211A] hover:bg-white'
              }`}
            >
              {m}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-[#0B211A]">Pattern:</span>
          <select
            value={companyPattern}
            onChange={(e) => {
              setCompanyPattern(e.target.value);
              loadQuestions(mode, e.target.value);
            }}
            className="px-3 py-1.5 rounded-xl border-2 border-[#0B211A] text-xs font-bold bg-white text-[#0B211A]"
          >
            <option value="All">All Patterns (Full Bank)</option>
            <option value="TCS">TCS NQT Pattern</option>
            <option value="Accenture">Accenture Pattern</option>
            <option value="Flipkart">Flipkart SDE-1</option>
            <option value="Amazon">Amazon SDE-1</option>
            <option value="Infosys">Infosys SP / DSE</option>
          </select>
        </div>
      </Card>

      {/* Anti-Cheat Warning */}
      {tabWarning && (
        <Card className="p-3.5 bg-[#FF7A29]/25 flex items-center justify-between gap-3 text-xs font-bold text-[#0B211A]">
          <span className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-[#0B211A]" />
            Anti-Cheat Notice: Tab switch detected ({tabSwitches} total). Stay inside this window during proctored mocks.
          </span>
          <button onClick={() => setTabWarning(false)} className="underline cursor-pointer">
            Acknowledge
          </button>
        </Card>
      )}

      {/* Result Banner + PDF Certificate */}
      {submittedResult && (
        <Card tone="forest" className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <Badge tone="lime">ASSESSMENT COMPLETED</Badge>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold tabular-nums text-[#FFF6E9]">
              Score: {submittedResult.score_percent}% · Batch Rank #{submittedResult.rank} of{' '}
              {submittedResult.total_participants}
            </h2>
            <p className="text-xs text-[#FFF6E9]/80 tabular-nums font-mono">
              Time: {fmtTime(submittedResult.time_taken_seconds)} · Tab switches:{' '}
              {submittedResult.tab_switches} · Cert: {submittedResult.certificate_id}
            </p>
            <div className="flex flex-wrap gap-3 pt-1 text-xs">
              {Object.entries(submittedResult.topic_breakdown || {}).map(([topic, pct]: any) => (
                <span key={topic} className="font-mono font-bold text-[#D6FF3F] tabular-nums">
                  {topic}: {pct}%
                </span>
              ))}
            </div>
          </div>

          <Button
            variant="lime"
            onClick={() =>
              exportAssessmentCertificatePdf({
                studentName: user?.full_name || 'Student',
                college: user?.college || 'College Batch 2026',
                mode: submittedResult.mode,
                companyPattern: submittedResult.company_pattern,
                scorePercent: submittedResult.score_percent,
                certificateId: submittedResult.certificate_id,
                rank: submittedResult.rank,
              })
            }
          >
            <Award className="w-4 h-4" />
            Download Certificate PDF
          </Button>
        </Card>
      )}

      {/* Section Switch: MCQs vs Coding */}
      <div className="flex flex-wrap gap-2">
        <Button
          variant={activeTab === 'mcqs' ? 'primary' : 'outline'}
          size="sm"
          onClick={() => setActiveTab('mcqs')}
        >
          Technical &amp; Aptitude MCQs ({mcqs.length})
        </Button>
        <Button
          variant={activeTab === 'coding' ? 'primary' : 'outline'}
          size="sm"
          onClick={() => setActiveTab('coding')}
        >
          <Terminal className="w-3.5 h-3.5" />
          Coding Sandbox ({codingProblems.length} Problems)
        </Button>
      </div>

      {/* MCQs View */}
      {activeTab === 'mcqs' && (
        <div className="space-y-4">
          {mcqs.map((q, idx) => {
            const chosen = answers[q.id];
            const showFeedback = !testActive && (chosen !== undefined || submittedResult);
            return (
              <Card key={q.id} className="p-6 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <Badge tone="sand">Q{idx + 1}</Badge>
                    <span className="font-bold text-[#0B211A]">{q.topic}</span>
                    <span className="text-[#5A5A4A]">· {q.difficulty}</span>
                  </div>
                  <Badge tone="lime">{q.companyTag}</Badge>
                </div>
                <p className="font-medium text-sm sm:text-base text-[#0B211A]">{q.question}</p>
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {q.options.map((opt, optIdx) => {
                    const isSelected = chosen === optIdx;
                    const isCorrect = optIdx === q.correctIndex;
                    let cls = 'border-[#0B211A] bg-[#FFF6E9] text-[#0B211A] hover:bg-[#D6FF3F]/40';
                    if (showFeedback && isCorrect) cls = 'border-[#0B211A] bg-[#D6FF3F] text-[#0B211A] font-bold';
                    else if (showFeedback && isSelected && !isCorrect)
                      cls = 'border-[#0B211A] bg-[#FF7A29]/35 text-[#0B211A] font-semibold';
                    else if (isSelected) cls = 'border-[#0B211A] bg-[#0B211A] text-[#D6FF3F] font-bold';

                    return (
                      <button
                        key={optIdx}
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                        className={`px-4 py-2.5 rounded-xl border-2 text-left text-xs sm:text-sm transition-colors cursor-pointer ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {showFeedback && (
                  <p className="text-xs text-[#0B211A] bg-[#FFF6E9] p-3 rounded-xl border-2 border-[#0B211A]/20">
                    <strong>Mentor Note:</strong> {q.explanation}
                  </p>
                )}
              </Card>
            );
          })}
          {!testActive && (
            <Button variant="primary" size="lg" onClick={handleSubmitTest}>
              Score &amp; Save Assessment Attempt
            </Button>
          )}
        </div>
      )}

      {/* Coding Sandbox View */}
      {activeTab === 'coding' && currentProblem && (
        <div className="grid lg:grid-cols-12 gap-6">
          <Card className="lg:col-span-5 p-6 space-y-4">
            <div className="flex flex-wrap gap-1.5">
              {codingProblems.map((p, idx) => (
                <button
                  key={p.id}
                  onClick={() => {
                    setSelectedCodeIdx(idx);
                    setRunOutput(null);
                  }}
                  className={`px-3 py-1.5 rounded-xl border-2 border-[#0B211A] text-xs font-bold cursor-pointer transition-colors ${
                    selectedCodeIdx === idx
                      ? 'bg-[#0B211A] text-[#D6FF3F]'
                      : 'bg-[#FFF6E9] text-[#0B211A] hover:bg-[#D6FF3F]'
                  }`}
                >
                  #{idx + 1} {p.topic}
                </button>
              ))}
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs">
                <Badge tone="orange">{currentProblem.difficulty}</Badge>
                <Badge tone="sand">{currentProblem.companyTag}</Badge>
              </div>
              <h2 className="font-heading text-xl font-bold text-[#0B211A]">{currentProblem.title}</h2>
              <p className="text-sm text-[#0B211A] leading-relaxed">{currentProblem.description}</p>
              <p className="text-xs font-mono text-[#5A5A4A]">
                Constraints: {currentProblem.constraints}
              </p>
            </div>

            <div className="space-y-2">
              {currentProblem.examples.map((ex, i) => (
                <div
                  key={i}
                  className="p-3 rounded-xl bg-[#FFF6E9] border-2 border-[#0B211A] text-xs font-mono text-[#0B211A] space-y-1"
                >
                  <div>Input: {ex.input}</div>
                  <div>Output: {ex.output}</div>
                </div>
              ))}
            </div>
          </Card>

          <Card tone="forest" className="lg:col-span-7 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-1 p-1 bg-white/10 border-2 border-[#D6FF3F]/40 rounded-xl">
                {(['python', 'java', 'cpp'] as const).map((lang) => (
                  <button
                    key={lang}
                    onClick={() => setLanguage(lang)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold uppercase cursor-pointer transition-colors ${
                      language === lang ? 'bg-[#D6FF3F] text-[#0B211A]' : 'text-[#FFF6E9]/80 hover:text-white'
                    }`}
                  >
                    {lang === 'cpp' ? 'C++' : lang}
                  </button>
                ))}
              </div>

              <Button variant="lime" size="sm" onClick={handleRunCode} disabled={runningCode}>
                <Play className="w-3.5 h-3.5" />
                {runningCode ? 'Running...' : 'Run 3 Test Cases'}
              </Button>
            </div>

            <textarea
              rows={13}
              spellCheck={false}
              value={currentCode}
              onChange={(e) => setCodeMap((prev) => ({ ...prev, [currentCodeKey]: e.target.value }))}
              className="w-full p-4 rounded-2xl bg-[#06140F] border-2 border-[#D6FF3F]/30 text-[#D6FF3F] font-mono text-xs sm:text-sm leading-relaxed focus:outline-none focus:border-[#D6FF3F]"
            />

            {runOutput && (
              <div className="space-y-2.5">
                <p className="text-xs font-bold text-[#D6FF3F] tabular-nums">
                  Test Result: {runOutput.passed_count}/{runOutput.total_count} Test Cases Passed
                </p>
                <div className="grid sm:grid-cols-3 gap-2.5">
                  {runOutput.results.map((r: any) => (
                    <div
                      key={r.case}
                      className={`p-3 rounded-xl border-2 text-xs ${
                        r.passed
                          ? 'bg-[#D6FF3F] border-[#FFF6E9] text-[#0B211A]'
                          : 'bg-[#FF7A29] border-[#FFF6E9] text-[#0B211A]'
                      }`}
                    >
                      <div className="flex items-center justify-between font-bold mb-1">
                        <span>Case {r.case}</span>
                        {r.passed ? (
                          <CheckCircle2 className="w-4 h-4 text-[#0B211A]" />
                        ) : (
                          <XCircle className="w-4 h-4 text-[#0B211A]" />
                        )}
                      </div>
                      <p className="font-mono text-[11px] truncate">
                        Expected: {typeof r.expected === 'string' ? r.expected : JSON.stringify(r.expected)}
                      </p>
                      <p className="font-mono text-[11px] truncate">
                        Output: {typeof r.actual === 'string' ? r.actual : JSON.stringify(r.actual)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Card>
        </div>
      )}

      {/* Past Assessment History */}
      {history.length > 0 && (
        <Card className="p-6">
          <h3 className="font-heading text-base font-bold text-[#0B211A] mb-3">
            Recent Assessment Certificates
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b-2 border-[#0B211A] text-xs text-[#5A5A4A]">
                  <th className="py-2 pr-4">Mode &amp; Pattern</th>
                  <th className="py-2 pr-4 text-right">Score</th>
                  <th className="py-2 pr-4 text-right">Duration</th>
                  <th className="py-2 pr-4">Certificate ID</th>
                  <th className="py-2 text-right">Export</th>
                </tr>
              </thead>
              <tbody>
                {history.slice(0, 6).map((h, i) => (
                  <tr key={h.id || i} className="border-b border-[#0B211A]/15">
                    <td className="py-2.5 pr-4 font-semibold text-[#0B211A]">
                      {h.company_pattern} · {h.mode}
                    </td>
                    <td className="py-2.5 pr-4 text-right font-mono font-bold tabular-nums text-[#0B211A]">
                      {h.score_percent}%
                    </td>
                    <td className="py-2.5 pr-4 text-right font-mono text-xs tabular-nums text-[#5A5A4A]">
                      {fmtTime(h.time_taken_seconds)}
                    </td>
                    <td className="py-2.5 pr-4 font-mono text-xs text-[#5A5A4A]">
                      {h.certificate_id}
                    </td>
                    <td className="py-2.5 text-right">
                      <button
                        onClick={() =>
                          exportAssessmentCertificatePdf({
                            studentName: user?.full_name || 'Student',
                            college: user?.college || 'College Batch 2026',
                            mode: h.mode,
                            companyPattern: h.company_pattern,
                            scorePercent: h.score_percent,
                            certificateId: h.certificate_id,
                            rank: 1,
                          })
                        }
                        className="text-xs font-bold text-[#0B211A] hover:text-[#FF7A29] underline cursor-pointer"
                      >
                        PDF
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
