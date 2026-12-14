import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, KeyRound, Loader2, MailCheck, ShieldCheck, Sparkles, TrendingUp } from 'lucide-react';
import { Badge, Button, Card } from '../components/ui/Primitives';
import { apiRequest } from '../services/api';
import { createDemoUserProfile } from '../services/demoMode';
import { useAppStore } from '../store/useAppStore';
import type { UserProfile } from '../types';

type AuthMode = 'login' | 'register' | 'forgot' | 'reset';

function isFetchFailure(err: unknown): boolean {
  if (err instanceof TypeError) return true;
  const msg = err instanceof Error ? err.message : String(err || '');
  return /failed to fetch|networkerror|load failed|network request failed/i.test(msg);
}

export function AuthPage() {
  const { setActiveView, setAuthenticatedUser } = useAppStore();
  const [mode, setMode] = useState<AuthMode>('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [college, setCollege] = useState('NIT Trichy');
  const [branch, setBranch] = useState('CSE');
  const [gradYear, setGradYear] = useState(2026);
  const [cgpa, setCgpa] = useState(8.2);
  const [role, setRole] = useState<'STUDENT' | 'PLACEMENT_OFFICER'>('STUDENT');

  // Verification / Reset preview states
  const [verifyToken, setVerifyToken] = useState<string | null>(null);
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const switchToDemoSession = (
    demoEmail: string,
    toastMsg: string,
    extras?: {
      full_name?: string;
      college?: string;
      branch?: string;
      graduation_year?: number;
      cgpa?: number;
      role?: 'STUDENT' | 'PLACEMENT_OFFICER';
    }
  ) => {
    const demoUser = createDemoUserProfile({ email: demoEmail, ...extras });
    setNotice(toastMsg);
    setAuthenticatedUser(demoUser, 'demo-local-token', {
      demoMode: true,
      demoToast: toastMsg,
    });
  };

  const handleLogin = async (loginEmail = email, loginPass = password) => {
    if (loading) return;
    setError(null);
    setNotice(null);
    setLoading(true);
    try {
      const res = await apiRequest<{ access_token: string; user: UserProfile }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: loginEmail, password: loginPass }),
      });
      const usedDemo = Boolean(res.isDemo);
      setAuthenticatedUser(res.data.user, res.data.access_token, {
        demoMode: usedDemo,
        demoToast: usedDemo ? 'Server not reachable. Switched to Demo Mode.' : null,
      });
    } catch (err: any) {
      console.error('[AuthPage] Login error:', err);
      if (isFetchFailure(err)) {
        switchToDemoSession(
          loginEmail || 'student@demo.com',
          'Server not reachable. Switched to Demo Mode.'
        );
      } else {
        setError(err?.message || 'Sign in failed. Please check your credentials.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setNotice(null);
    setLoading(true);
    try {
      const res = await apiRequest<{ access_token: string; verification_token: string; user: UserProfile }>(
        '/auth/register',
        {
          method: 'POST',
          body: JSON.stringify({
            email,
            password,
            full_name: fullName,
            college,
            branch,
            graduation_year: gradYear,
            cgpa,
            role,
          }),
        }
      );
      const usedDemo = Boolean(res.isDemo);
      if (!usedDemo && res.data.verification_token) {
        setVerifyToken(res.data.verification_token);
      }
      const msg = usedDemo
        ? 'Demo Mode: Account created locally'
        : 'Account created! Welcome to SkillSetu.';
      setNotice(msg);
      setAuthenticatedUser(res.data.user, res.data.access_token, {
        demoMode: usedDemo,
        demoToast: usedDemo ? 'Demo Mode: Account created locally' : null,
      });
    } catch (err: any) {
      console.error('[AuthPage] Registration error:', err);
      if (isFetchFailure(err)) {
        switchToDemoSession(email, 'Demo Mode: Account created locally', {
          full_name: fullName,
          college,
          branch,
          graduation_year: gradYear,
          cgpa,
          role,
        });
      } else {
        setError(err?.message || 'Registration failed. Please check your details.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyEmail = async () => {
    if (!verifyToken || loading) return;
    setLoading(true);
    try {
      await apiRequest(`/auth/verify-email/${verifyToken}`, { method: 'POST' });
      setNotice('Email verified successfully!');
      setVerifyToken(null);
    } catch (err: any) {
      console.error('[AuthPage] Email verify error:', err);
      setError(isFetchFailure(err) ? 'Server not reachable. Switched to Demo Mode.' : err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setLoading(true);
    try {
      const res = await apiRequest<{ reset_token_preview: string | null }>('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      if (res.data.reset_token_preview) {
        setResetToken(res.data.reset_token_preview);
        setNotice('15-minute reset token generated and pre-filled below.');
      } else {
        setNotice('If that email exists, reset instructions were generated.');
      }
      setMode('reset');
    } catch (err: any) {
      console.error('[AuthPage] Forgot password error:', err);
      if (isFetchFailure(err)) {
        setResetToken('DEMO-RESET-15MIN');
        setNotice('Server not reachable. Generated local Demo Mode reset token.');
        setMode('reset');
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setLoading(true);
    try {
      await apiRequest('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token: resetToken, new_password: newPassword }),
      });
      setNotice('Password updated! You can now sign in with your new password.');
      setMode('login');
    } catch (err: any) {
      console.error('[AuthPage] Reset password error:', err);
      if (isFetchFailure(err)) {
        setNotice('Server not reachable. Switched to Demo Mode—sign in with any password.');
        setMode('login');
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF6E9] grid lg:grid-cols-12">
      {/* Left Form Column */}
      <div className="lg:col-span-6 flex flex-col justify-center py-10 px-4 sm:px-10 lg:px-14">
        <div className="max-w-md w-full mx-auto">
          <button
            onClick={() => setActiveView('landing')}
            className="inline-flex items-center gap-2 text-sm font-bold text-[#0B211A] hover:underline mb-6 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to SkillSetu home
          </button>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          >
            <Card className="p-7 sm:p-8">
              <div className="mb-6">
                <div className="inline-flex items-center gap-2 mb-2">
                  <span className="w-8 h-8 rounded-lg bg-[#0B211A] text-[#D6FF3F] font-heading font-bold flex items-center justify-center border-2 border-[#0B211A]">
                    S
                  </span>
                  <span className="font-heading text-2xl font-bold text-[#0B211A]">SkillSetu</span>
                </div>
                <h1 className="font-heading text-2xl font-bold text-[#0B211A] mt-1">
                  {mode === 'login' && 'Welcome back—let’s check your prep'}
                  {mode === 'register' && 'Create your campus placement account'}
                  {mode === 'forgot' && 'Reset your password'}
                  {mode === 'reset' && 'Set a fresh password'}
                </h1>
              </div>

              {(mode === 'login' || mode === 'register') && (
                <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#FFF6E9] border-2 border-[#0B211A] mb-6">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setError(null);
                    }}
                    className={`py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                      mode === 'login' ? 'bg-[#0B211A] text-[#D6FF3F]' : 'text-[#0B211A]'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('register');
                      setError(null);
                    }}
                    className={`py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                      mode === 'register' ? 'bg-[#0B211A] text-[#D6FF3F]' : 'text-[#0B211A]'
                    }`}
                  >
                    Create Account
                  </button>
                </div>
              )}

              {error && (
                <div className="mb-4 p-3 rounded-xl bg-[#FF7A29]/25 border-2 border-[#0B211A] text-xs font-bold text-[#0B211A]">
                  {error}
                </div>
              )}
              {notice && (
                <div className="mb-4 p-3 rounded-xl bg-[#D6FF3F]/60 border-2 border-[#0B211A] text-xs font-bold text-[#0B211A] flex items-center justify-between gap-2">
                  <span>{notice}</span>
                  {verifyToken && (
                    <Button variant="primary" size="sm" onClick={handleVerifyEmail}>
                      Verify Email Now
                    </Button>
                  )}
                </div>
              )}

              {mode === 'login' && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleLogin();
                  }}
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-xs font-bold text-[#0B211A] mb-1.5">
                      College or Personal Email
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="student@demo.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#0B211A] bg-white text-sm text-[#0B211A]"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-bold text-[#0B211A]">Password</label>
                      <button
                        type="button"
                        onClick={() => setMode('forgot')}
                        className="text-xs font-bold text-[#0B211A] hover:underline underline cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#0B211A] bg-white text-sm text-[#0B211A]"
                    />
                  </div>

                  <Button type="submit" variant="primary" size="lg" disabled={loading} className="w-full">
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Signing in...
                      </>
                    ) : (
                      'Sign In to Workspace'
                    )}
                  </Button>

                  <div className="pt-4 mt-4 border-t-2 border-[#0B211A]/15 space-y-2.5">
                    <p className="text-xs font-bold text-[#3A3A3A]">Instant Preview Accounts</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => handleLogin('student@demo.com', 'Demo1234')}
                        className="nb-btn px-3 py-2.5 rounded-xl bg-[#D6FF3F] border-2 border-[#0B211A] shadow-[3px_3px_0px_#0B211A] text-[#0B211A] text-xs font-bold text-left cursor-pointer disabled:opacity-60"
                      >
                        <span className="block">Student Demo</span>
                        <span className="text-[11px] font-medium text-[#0B211A]">student@demo.com</span>
                      </button>
                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => handleLogin('tpo@nit.edu.in', 'Officer@2026')}
                        className="nb-btn px-3 py-2.5 rounded-xl bg-[#FFF6E9] border-2 border-[#0B211A] shadow-[3px_3px_0px_#0B211A] text-[#0B211A] text-xs font-bold text-left cursor-pointer disabled:opacity-60"
                      >
                        <span className="block">Placement Officer</span>
                        <span className="text-[11px] font-medium text-[#3A3A3A]">Dr. Arvind Mehta</span>
                      </button>
                    </div>
                  </div>
                </form>
              )}

              {mode === 'register' && (
                <form onSubmit={handleRegister} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-bold text-[#0B211A] mb-1">Full Name</label>
                    <input
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Aarav Kulkarni"
                      className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#0B211A] bg-white text-sm text-[#0B211A]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#0B211A] mb-1">Email</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="aarav@college.edu.in"
                      className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#0B211A] bg-white text-sm text-[#0B211A]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#0B211A] mb-1">
                      Password (min 8 chars)
                    </label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="StrongPass@2026"
                      className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#0B211A] bg-white text-sm text-[#0B211A]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#0B211A] mb-1">College</label>
                      <input
                        value={college}
                        onChange={(e) => setCollege(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border-2 border-[#0B211A] bg-white text-sm text-[#0B211A]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#0B211A] mb-1">Branch</label>
                      <select
                        value={branch}
                        onChange={(e) => setBranch(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border-2 border-[#0B211A] text-sm bg-white text-[#0B211A]"
                      >
                        <option value="CSE">B.Tech CSE</option>
                        <option value="IT">B.Tech IT</option>
                        <option value="ECE">B.Tech ECE</option>
                        <option value="MCA">MCA</option>
                        <option value="BCA">BCA</option>
                        <option value="B.Sc CS">B.Sc CS</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    <div>
                      <label className="block text-xs font-bold text-[#0B211A] mb-1">Grad Year</label>
                      <input
                        type="number"
                        value={gradYear}
                        onChange={(e) => setGradYear(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-xl border-2 border-[#0B211A] bg-white text-sm tabular-nums text-[#0B211A]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#0B211A] mb-1">CGPA</label>
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        max="10"
                        value={cgpa}
                        onChange={(e) => setCgpa(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-xl border-2 border-[#0B211A] bg-white text-sm tabular-nums text-[#0B211A]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#0B211A] mb-1">Role</label>
                      <select
                        value={role}
                        onChange={(e) => setRole(e.target.value as 'STUDENT' | 'PLACEMENT_OFFICER')}
                        className="w-full px-2 py-2 rounded-xl border-2 border-[#0B211A] text-xs bg-white text-[#0B211A]"
                      >
                        <option value="STUDENT">Student</option>
                        <option value="PLACEMENT_OFFICER">T&amp;P Officer</option>
                      </select>
                    </div>
                  </div>

                  <Button type="submit" variant="lime" size="lg" disabled={loading} className="w-full mt-2">
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Creating account...
                      </>
                    ) : (
                      'Create Account'
                    )}
                  </Button>
                </form>
              )}

              {mode === 'forgot' && (
                <form onSubmit={handleForgot} className="space-y-4">
                  <p className="text-xs text-[#3A3A3A]">
                    Enter your registered email to receive a 15-minute password reset token.
                  </p>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@demo.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#0B211A] bg-white text-sm text-[#0B211A]"
                  />
                  <Button type="submit" variant="primary" size="lg" disabled={loading} className="w-full">
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <MailCheck className="w-4 h-4" />}
                    {loading ? 'Generating token...' : 'Send Reset Token'}
                  </Button>
                  <button
                    type="button"
                    onClick={() => setMode('login')}
                    className="w-full text-xs font-bold text-[#3A3A3A] hover:text-[#0B211A] cursor-pointer"
                  >
                    Back to Sign In
                  </button>
                </form>
              )}

              {mode === 'reset' && (
                <form onSubmit={handleReset} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-[#0B211A] mb-1">Reset Token</label>
                    <input
                      required
                      value={resetToken}
                      onChange={(e) => setResetToken(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#0B211A] bg-white text-xs font-mono text-[#0B211A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#0B211A] mb-1">
                      New Password (8+ chars)
                    </label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#0B211A] bg-white text-sm text-[#0B211A]"
                    />
                  </div>
                  <Button type="submit" variant="lime" size="lg" disabled={loading} className="w-full">
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
                    {loading ? 'Updating...' : 'Update Password'}
                  </Button>
                </form>
              )}

              <div className="mt-6 pt-4 border-t-2 border-[#0B211A]/15 flex items-center gap-2 text-[11px] text-[#3A3A3A] font-medium">
                <ShieldCheck className="w-4 h-4 text-[#0B211A] shrink-0" />
                <span>Bcrypt-12 hashing · HttpOnly Secure refresh cookies · RBAC enforced</span>
              </div>
            </Card>
          </motion.div>
        </div>
      </div>

      {/* Right Animated Visual Panel (Hidden on mobile < lg) */}
      <div className="hidden lg:flex lg:col-span-6 bg-[#0B211A] text-white p-12 flex-col justify-between relative overflow-hidden border-l-2 border-[#0B211A]">
        <div className="space-y-4 max-w-lg relative z-10">
          <Badge tone="lime">
            <Sparkles className="w-3.5 h-3.5" />
            Golden Hour Placement Prep
          </Badge>
          <h2 className="font-heading text-4xl font-bold leading-tight text-white">
            From campus syllabus to{' '}
            <span className="inline-block bg-[#D6FF3F] text-[#0B211A] px-2.5 py-0.5 rounded-lg">
              92% JD Match
            </span>{' '}
            in 8 focused weeks.
          </h2>
          <p className="text-sm text-white/90 leading-relaxed">
            Built for Indian B.Tech, BCA, MCA, and B.Sc students aiming for TCS Digital, Flipkart SDE-1, Razorpay, Zeta, and Amazon OA.
          </p>
        </div>

        <motion.div
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
          className="relative z-10 my-6"
        >
          <Card className="p-5 bg-[#FFF6E9] max-w-md shadow-[8px_8px_0px_#D6FF3F]">
            <div className="flex items-center justify-between gap-3 mb-3">
              <div className="flex items-center gap-2.5">
                <img
                  src="/src/assets/images/avatar_student_kislay_1797249754964.jpg"
                  alt="Kislay Raj"
                  width={44}
                  height={44}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-11 h-11 rounded-full object-cover border-2 border-[#0B211A]"
                />
                <div>
                  <p className="text-sm font-bold text-[#0B211A]">Kislay Raj · NIT Trichy</p>
                  <p className="text-xs text-[#3A3A3A]">Target: Flipkart SDE-1</p>
                </div>
              </div>
              <Badge tone="orange">
                <TrendingUp className="w-3.5 h-3.5" />
                +38%
              </Badge>
            </div>
            <div className="p-3 rounded-xl bg-white border-2 border-[#0B211A] text-xs font-medium text-[#0B211A]">
              &ldquo;Master Redis caching + Machine Coding LLD this week to jump from 76% to 92% match.&rdquo;
            </div>
          </Card>
        </motion.div>

        <div className="grid grid-cols-3 gap-4 relative z-10">
          {[
            { k: '32+', v: 'Indian JDs' },
            { k: '524', v: 'Skill Ontology' },
            { k: '210+', v: 'Mock Q&As' },
          ].map((s) => (
            <div key={s.v} className="p-4 rounded-2xl bg-white/10 border-2 border-[#D6FF3F]/30">
              <div className="font-heading text-2xl font-bold text-[#D6FF3F]">{s.k}</div>
              <div className="text-xs text-white/90">{s.v}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
