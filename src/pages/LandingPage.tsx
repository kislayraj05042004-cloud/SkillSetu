import React, { Suspense, lazy, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Code2,
  Compass,
  FileSearch,
  Sparkles,
  Users,
} from 'lucide-react';
import { Hero3DCanvasFallback } from '../components/hero/Hero3DScene';
import {
  Badge,
  Button,
  Card,
  CountUpNumber,
  ErrorBoundary,
  RevealOnScroll,
  SectionHeading,
} from '../components/ui/Primitives';
import { useAppStore } from '../store/useAppStore';

const Hero3DScene = lazy(() => import('../components/hero/Hero3DScene'));

const FAQS = [
  {
    q: 'How does SkillSetu analyze job descriptions without external AI APIs?',
    a: 'Our NLP engine runs 100% locally using TF-IDF vectorization, Cosine Similarity, RAKE keyword extraction, and a curated 524-skill ontology normalizing Indian campus aliases like JS to JavaScript and k8s to Kubernetes.',
  },
  {
    q: 'Which Indian companies and hiring patterns are included?',
    a: 'SkillSetu ships with 32 real JD benchmarks across TCS NQT (Ninja, Digital, Prime), Infosys SP/DSE, Wipro Elite, Accenture ASE, Flipkart SDE-1, Razorpay, Zeta, Swiggy, Zomato, CRED, Amazon India, and Microsoft IDC.',
  },
  {
    q: 'Can our college Training & Placement (T&P) cell onboard an entire batch?',
    a: 'Yes. Placement Officers get a dedicated role-protected dashboard to bulk upload students via CSV, post campus drives, publish custom coding assessments, and export placement readiness reports.',
  },
  {
    q: 'Is my resume PDF and personal data stored safely?',
    a: 'Uploaded PDFs and JPGs are strictly capped at 2MB, verified by MIME and file signature magic bytes, stored under randomized UUID filenames, and protected with bcrypt cost-12 hashing and HttpOnly refresh cookies.',
  },
];

const MARQUEE_ITEMS = [
  'TCS • Infosys • Flipkart • Razorpay • 92% Match',
  'Zeta • Swiggy • Zomato • CRED • Amazon India',
  '524-Skill Offline Ontology • 4–12 Week Roadmaps',
  'TCS • Infosys • Flipkart • Razorpay • 92% Match',
  'Zeta • Swiggy • Zomato • CRED • Amazon India',
];

export function LandingPage() {
  const { setActiveView } = useAppStore();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  return (
    <div className="min-h-screen bg-[#FFF6E9] text-[#0B211A]">
      {/* Floating Pill Navbar */}
      <div className="sticky top-4 z-40 px-4 sm:px-6 pointer-events-none">
        <header className="pointer-events-auto max-w-[1120px] mx-auto px-4 sm:px-6 h-16 rounded-full bg-[#FFF6E9]/85 backdrop-blur-md border-2 border-[#0B211A] shadow-[4px_4px_0px_#0B211A] flex items-center justify-between gap-4">
          <a
            href="#top"
            className="inline-flex items-center gap-2 font-heading text-lg sm:text-xl font-bold text-[#0B211A] whitespace-nowrap shrink-0"
          >
            <span className="w-8 h-8 rounded-full bg-[#0B211A] text-[#D6FF3F] flex items-center justify-center text-sm font-bold">
              S
            </span>
            <span>SkillSetu</span>
          </a>

          <nav
            className="hidden md:flex items-center gap-6 text-sm font-semibold text-[#0B211A]"
            aria-label="Primary Navigation"
          >
            <a href="#how-it-works" className="hover:underline underline-offset-4 transition-colors whitespace-nowrap">
              How it Works
            </a>
            <a href="#features" className="hover:underline underline-offset-4 transition-colors whitespace-nowrap">
              Features
            </a>
            <a href="#stories" className="hover:underline underline-offset-4 transition-colors whitespace-nowrap">
              Stories
            </a>
            <a href="#pricing" className="hover:underline underline-offset-4 transition-colors whitespace-nowrap">
              Pricing
            </a>
            <a href="#faq" className="hover:underline underline-offset-4 transition-colors whitespace-nowrap">
              FAQ
            </a>
          </nav>

          <Button
            variant="lime"
            size="sm"
            onClick={() => setActiveView('auth')}
            className="rounded-full px-5"
          >
            Get Started
            <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        </header>
      </div>

      {/* Hero Split Section */}
      <section id="top" className="max-w-[1280px] mx-auto px-4 sm:px-8 pt-10 pb-14 lg:pt-14 lg:pb-16">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 flex flex-col justify-center"
          >
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="mb-4"
            >
              <Badge tone="lime">
                <Sparkles className="w-3.5 h-3.5" />
                Built for B.Tech · BCA · MCA · B.Sc Placements
              </Badge>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.2 }}
              className="font-heading font-bold text-[#0B211A] leading-[1.04] mb-5"
              style={{ fontSize: 'clamp(2.4rem, 4.7vw, 4.1rem)', textWrap: 'balance' }}
            >
              Turn your syllabus into{' '}
              <span className="inline-block bg-[#D6FF3F] text-[#0B211A] px-3 py-0.5 rounded-xl border-2 border-[#0B211A] -rotate-1 shadow-[4px_4px_0px_#0B211A]">
                Day-1
              </span>{' '}
              placement offers.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.3 }}
              className="text-base sm:text-lg text-[#3A3A3A] max-w-xl leading-relaxed mb-8"
            >
              Stop guessing what recruiters test. Compare your resume against 32+ real Indian tech JDs, unlock a friendly 4–12 week study plan, and clear coding rounds with calm confidence.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.4 }}
              className="flex flex-wrap items-center gap-4"
            >
              <Button variant="primary" size="lg" onClick={() => setActiveView('auth')}>
                Start Free Skill Analysis
                <ArrowRight className="w-4 h-4" />
              </Button>
              <Button variant="lime" size="lg" onClick={() => setActiveView('auth')}>
                Explore Student Demo
              </Button>
            </motion.div>
          </motion.div>

          {/* Right: Interactive 3D Visual on Desktop (>=768px), static campus photo on Mobile */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <Card className="overflow-hidden">
              {isDesktop ? (
                <ErrorBoundary fallback={<Hero3DCanvasFallback />}>
                  <Suspense fallback={<Hero3DCanvasFallback />}>
                    <Hero3DScene />
                  </Suspense>
                </ErrorBoundary>
              ) : (
                <Hero3DCanvasFallback />
              )}

              <div className="p-5 bg-[#0B211A] text-white border-t-2 border-[#0B211A] flex items-center justify-between gap-4">
                <div>
                  <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-[#D6FF3F]">
                    Live Mentor Insight
                  </span>
                  <p className="text-sm font-medium mt-0.5 text-white">
                    &ldquo;Hey Kislay, you&apos;re just 3 skills away from Flipkart SDE role!&rdquo;
                  </p>
                </div>
                <div className="px-3 py-1.5 rounded-xl bg-[#D6FF3F] text-[#0B211A] border-2 border-white font-mono text-base font-bold tabular-nums shrink-0">
                  76%
                </div>
              </div>
            </Card>
          </motion.div>
        </div>

        {/* 4-Column Quantitative Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-10">
          {[
            { num: 32, suffix: '+', label: 'Real Indian Tech JDs (TCS to Flipkart)' },
            { num: 524, suffix: '', label: 'Normalized Skills in Offline Ontology' },
            { num: 75, suffix: '+', label: 'MCQs & Coding Test-Case Problems' },
            { num: 210, suffix: '+', label: 'Company-Tagged HR & Tech Q&As' },
          ].map((item, idx) => (
            <RevealOnScroll key={item.label} delay={idx * 0.08}>
              <Card lift className="p-5 h-full">
                <CountUpNumber
                  value={item.num}
                  suffix={item.suffix}
                  className="font-heading text-3xl sm:text-4xl font-bold text-[#0B211A]"
                />
                <p className="text-xs sm:text-sm text-[#3A3A3A] mt-1 font-medium">{item.label}</p>
              </Card>
            </RevealOnScroll>
          ))}
        </div>
      </section>

      {/* Infinite Marquee Strip */}
      <div className="w-full bg-[#0B211A] text-[#D6FF3F] border-y-2 border-[#0B211A] py-3.5 overflow-hidden">
        <div className="animate-marquee flex items-center gap-10 whitespace-nowrap font-heading text-base sm:text-lg font-bold tracking-wide">
          {MARQUEE_ITEMS.concat(MARQUEE_ITEMS).map((text, idx) => (
            <span key={idx} className="inline-flex items-center gap-8">
              <span>{text}</span>
              <span className="w-2.5 h-2.5 rounded-full bg-[#FF7A29] inline-block" aria-hidden="true" />
            </span>
          ))}
        </div>
      </div>

      {/* How It Works */}
      <section id="how-it-works" className="max-w-[1280px] mx-auto px-4 sm:px-8 py-16">
        <RevealOnScroll>
          <SectionHeading
            eyebrow="Your Placement Playbook"
            title="Three simple steps from campus syllabus to offer letter"
            highlightWord="offer letter"
            subtitle="No random 500-video playlists. Focus strictly on the exact gaps recruiters look for in your dream role."
          />
        </RevealOnScroll>

        <div className="grid md:grid-cols-3 gap-6 mt-10">
          {[
            {
              step: '01. Run Offline Skill-Gap Check',
              desc: 'Upload your resume PDF or tag your skills, then benchmark against 32 real Indian JDs using local TF-IDF, Cosine Similarity, and RAKE extraction.',
              icon: FileSearch,
              badge: 'Offline NLP',
              tone: 'lime' as const,
            },
            {
              step: '02. Follow Your 4–12 Week Roadmap',
              desc: 'Get daily 15-minute theory notes, curated YouTube & docs links, coding drills, and weekend mini-projects you can drag and reorder.',
              icon: Compass,
              badge: 'XP + Streaks',
              tone: 'orange' as const,
            },
            {
              step: '03. Clear Coding & HR Rounds',
              desc: 'Practice Python, Java, and C++ assessments with proctored timers, test-case sandboxes, mock interviews, and timed aptitude drills.',
              icon: Code2,
              badge: 'Day-1 Ready',
              tone: 'forest' as const,
            },
          ].map((card, idx) => {
            const Icon = card.icon;
            return (
              <RevealOnScroll key={card.step} delay={idx * 0.1}>
                <Card lift className="p-6 h-full flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <div className="w-12 h-12 rounded-2xl bg-[#0B211A] text-[#D6FF3F] border-2 border-[#0B211A] flex items-center justify-center shadow-[3px_3px_0px_#FF7A29]">
                        <Icon className="w-5 h-5" />
                      </div>
                      <Badge tone={card.tone}>{card.badge}</Badge>
                    </div>
                    <h3 className="font-heading text-xl font-bold text-[#0B211A] mb-2">{card.step}</h3>
                    <p className="text-sm text-[#3A3A3A] leading-relaxed">{card.desc}</p>
                  </div>
                </Card>
              </RevealOnScroll>
            );
          })}
        </div>
      </section>

      {/* Deep Forest Alternate Section: Bento Features */}
      <section id="features" className="bg-[#0B211A] text-white py-16 border-y-2 border-[#0B211A]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
          <RevealOnScroll>
            <SectionHeading
              dark
              eyebrow="Inside SkillSetu"
              title="Everything your placement cell & seniors wish you had earlier"
              highlightWord="wished"
              subtitle="Built for Indian engineering and degree students aiming for service, fintech, and product roles."
            />
          </RevealOnScroll>

          <div className="grid lg:grid-cols-12 gap-6 items-stretch mt-10">
            <RevealOnScroll className="lg:col-span-5">
              <Card className="overflow-hidden h-full flex flex-col">
                <img
                  src="/src/assets/images/feature_roadmap_desk_1797249754669.jpg"
                  alt="Engineering student desk with architecture notebook and laptop"
                  width={640}
                  height={480}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-64 object-cover border-b-2 border-[#0B211A]"
                />
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <Badge tone="orange" className="mb-3">
                      Gamified Progress
                    </Badge>
                    <h3 className="font-heading text-xl font-bold text-[#0B211A]">
                      Daily Roadmaps with XP, Streaks &amp; PDF Export
                    </h3>
                    <p className="text-sm text-[#3A3A3A] mt-2 leading-relaxed">
                      Drag-and-drop modules around semester exams, earn XP from Level 1 to 10, celebrate level-ups, and export crisp PDF study plans.
                    </p>
                  </div>
                </div>
              </Card>
            </RevealOnScroll>

            <div className="lg:col-span-7 grid sm:grid-cols-2 gap-6">
              <RevealOnScroll delay={0.08}>
                <Card lift className="p-6 h-full">
                  <Badge tone="lime" className="mb-3">
                    Compare JDs
                  </Badge>
                  <h3 className="font-heading text-lg font-bold text-[#0B211A]">Side-by-Side JD Comparison</h3>
                  <p className="text-sm text-[#3A3A3A] mt-2 leading-relaxed">
                    Compare TCS Digital vs Flipkart SDE-1 or Razorpay vs Zeta side-by-side to spot overlapping skills and expected CTC bands.
                  </p>
                </Card>
              </RevealOnScroll>

              <RevealOnScroll delay={0.14}>
                <Card lift className="p-6 h-full">
                  <Badge tone="violet" className="mb-3">
                    Code Sandbox
                  </Badge>
                  <h3 className="font-heading text-lg font-bold text-[#0B211A]">Proctored Coding Engine</h3>
                  <p className="text-sm text-[#3A3A3A] mt-2 leading-relaxed">
                    Write Python, Java, or C++, run against 3 test cases, track tab switches, and download verified assessment certificates.
                  </p>
                </Card>
              </RevealOnScroll>

              <RevealOnScroll delay={0.2}>
                <Card lift className="p-6 h-full">
                  <Badge tone="orange" className="mb-3">
                    Mock Studio
                  </Badge>
                  <h3 className="font-heading text-lg font-bold text-[#0B211A]">210+ HR &amp; Technical Q&amp;As</h3>
                  <p className="text-sm text-[#3A3A3A] mt-2 leading-relaxed">
                    Filter company questions, answer in the Mock Interview Simulator with self-rating, and drill timed Quant, Logical, and Verbal aptitude.
                  </p>
                </Card>
              </RevealOnScroll>

              <RevealOnScroll delay={0.26}>
                <Card tone="lime" lift className="p-6 h-full">
                  <div className="flex items-center gap-2 text-[#0B211A] text-xs font-bold uppercase tracking-wider mb-3">
                    <Users className="w-4 h-4" />
                    For T&amp;P Officers
                  </div>
                  <h3 className="font-heading text-lg font-bold text-[#0B211A]">Campus Batch Analytics &amp; CSV Sync</h3>
                  <p className="text-sm text-[#0B211A] mt-2 leading-relaxed font-medium">
                    Bulk onboard students via CSV, catch batch-wide skill gaps early, post campus drives, and export placement readiness reports.
                  </p>
                </Card>
              </RevealOnScroll>
            </div>
          </div>
        </div>
      </section>

      {/* Success Stories */}
      <section id="stories" className="max-w-[1280px] mx-auto px-4 sm:px-8 py-16">
        <RevealOnScroll>
          <SectionHeading
            eyebrow="Campus Outcomes"
            title="Real prep journeys from Indian campuses"
            highlightWord="Indian campuses"
          />
        </RevealOnScroll>

        <div className="grid md:grid-cols-3 gap-6 mt-10">
          {[
            {
              name: 'Kislay Raj',
              role: 'B.Tech CSE, NIT Trichy · Placed at Flipkart (28 LPA)',
              img: '/src/assets/images/avatar_student_kislay_1797249754964.jpg',
              quote:
                'Before SkillSetu my match for Flipkart SDE-1 was 48%. Following the 8-week Low-Level Design and Redis roadmap got me to 86% and cleared Machine Coding in one go.',
            },
            {
              name: 'Ananya Sharma',
              role: 'B.Tech IT, VIT Vellore · Placed at Razorpay (24 LPA)',
              img: '/src/assets/images/avatar_student_ananya_1797249755624.jpg',
              quote:
                'Comparing Razorpay and Zeta JDs showed I only lacked idempotency patterns and Kafka basics. The mock simulator and timed SQL drills sharpened my answers fast.',
            },
            {
              name: 'Dr. Arvind Mehta',
              role: 'Placement Cell Director · NIT Batch 2026',
              img: '/src/assets/images/avatar_placement_officer_1797249756035.jpg',
              quote:
                'Uploading 400 student profiles via CSV immediately revealed our batch lacked Docker and DBMS indexing skills, helping us lift placement readiness by 27% in 6 weeks.',
            },
          ].map((story, idx) => (
            <RevealOnScroll key={story.name} delay={idx * 0.1}>
              <Card lift className="p-6 h-full flex flex-col justify-between gap-5">
                <p className="text-sm text-[#0B211A] leading-relaxed font-medium">&ldquo;{story.quote}&rdquo;</p>
                <div className="flex items-center gap-3.5 pt-4 border-t-2 border-[#0B211A]/15">
                  <img
                    src={story.img}
                    alt={story.name}
                    width={48}
                    height={48}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-full object-cover border-2 border-[#0B211A] shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#0B211A] truncate">{story.name}</p>
                    <p className="text-xs text-[#3A3A3A] truncate">{story.role}</p>
                  </div>
                </div>
              </Card>
            </RevealOnScroll>
          ))}
        </div>
      </section>

      {/* Pricing: 3 Cards, Middle Tilted -2deg with Lime Background & Most Popular Badge */}
      <section id="pricing" className="max-w-[1280px] mx-auto px-4 sm:px-8 py-16 border-t-2 border-[#0B211A]/15">
        <RevealOnScroll>
          <SectionHeading
            center
            eyebrow="Transparent Plans"
            title="Start free. Upgrade only when your batch scales."
            highlightWord="free"
            subtitle="Every individual student gets full offline skill-gap checks, roadmaps, and mock coding tests at zero cost."
          />
        </RevealOnScroll>

        <div className="grid md:grid-cols-3 gap-7 mt-12 items-stretch">
          {/* Card 1 */}
          <RevealOnScroll delay={0.05}>
            <Card lift className="p-7 h-full flex flex-col justify-between">
              <div>
                <Badge tone="sand">Student Starter</Badge>
                <div className="mt-4 flex items-baseline gap-2">
                  <span className="font-heading text-4xl font-bold text-[#0B211A]">₹0</span>
                  <span className="text-sm text-[#3A3A3A] font-medium">forever free</span>
                </div>
                <p className="text-xs text-[#3A3A3A] mt-2">
                  Everything a B.Tech, BCA, or MCA student needs to start closing skill gaps today.
                </p>
                <ul className="mt-6 space-y-3 text-sm text-[#0B211A]">
                  {[
                    'Offline TF-IDF + RAKE Skill-Gap Analyzer',
                    '32+ Indian Tech JDs & Side-by-Side Compare',
                    '4, 8, and 12-Week Roadmap + PDF Export',
                    '55 MCQs, 20 Coding Problems & Mock Q&As',
                  ].map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-[#0B211A] mt-0.5 shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Button variant="outline" className="mt-8 w-full" onClick={() => setActiveView('auth')}>
                Create Free Account
              </Button>
            </Card>
          </RevealOnScroll>

          {/* Card 2: Middle Tilted -2deg, Electric Lime, Most Popular */}
          <RevealOnScroll delay={0.12}>
            <Card
              tone="lime"
              lift
              className="p-7 h-full flex flex-col justify-between md:-rotate-2 relative"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Badge tone="forest">Placement Sprint Pro</Badge>
                  <Badge tone="orange">Most Popular</Badge>
                </div>
                <div className="mt-4 flex items-baseline gap-2">
                  <span className="font-heading text-4xl font-bold text-[#0B211A]">₹299</span>
                  <span className="text-sm text-[#0B211A] font-semibold">/ semester</span>
                </div>
                <p className="text-xs text-[#0B211A] mt-2 font-medium">
                  Built for final-year &amp; pre-final students targeting Day-1 product offers.
                </p>
                <ul className="mt-6 space-y-3 text-sm text-[#0B211A] font-medium">
                  {[
                    'Everything in Student Starter included',
                    'Unlimited Timed 60-Min Company Mock Tests',
                    'Verified Assessment Certificates (PDF)',
                    'Priority Readiness Checklist & Resume Sync',
                  ].map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-[#0B211A] mt-0.5 shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Button variant="primary" className="mt-8 w-full" onClick={() => setActiveView('auth')}>
                Start Pro Sprint
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Card>
          </RevealOnScroll>

          {/* Card 3 */}
          <RevealOnScroll delay={0.18}>
            <Card tone="forest" lift className="p-7 h-full flex flex-col justify-between">
              <div>
                <Badge tone="lime">College T&amp;P Cell</Badge>
                <div className="mt-4 flex items-baseline gap-2">
                  <span className="font-heading text-4xl font-bold text-white">₹499</span>
                  <span className="text-sm text-white/90">/ student / year</span>
                </div>
                <p className="text-xs text-white/90 mt-2">
                  Full-batch visibility and campus placement drive orchestration for T&amp;P teams.
                </p>
                <ul className="mt-6 space-y-3 text-sm text-white">
                  {[
                    'Placement Officer Analytics Dashboard',
                    'CSV Bulk Student Import & Readiness Reports',
                    'College-Wide Skill-Gap Heatmap',
                    'Custom Proctored Tests & Campus Drive JDs',
                  ].map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-[#D6FF3F] mt-0.5 shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Button variant="lime" className="mt-8 w-full" onClick={() => setActiveView('auth')}>
                Launch T&amp;P Portal
              </Button>
            </Card>
          </RevealOnScroll>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="max-w-[1280px] mx-auto px-4 sm:px-8 py-16 border-t-2 border-[#0B211A]/15">
        <RevealOnScroll>
          <SectionHeading
            eyebrow="Questions Answered"
            title="Frequently Asked Questions"
          />
        </RevealOnScroll>

        <div className="space-y-3 max-w-3xl mt-8">
          {FAQS.map((item, idx) => {
            const open = openFaq === idx;
            return (
              <Card key={item.q} className="overflow-hidden">
                <button
                  onClick={() => setOpenFaq(open ? null : idx)}
                  className="w-full px-6 py-4 flex items-center justify-between text-left gap-4 cursor-pointer"
                >
                  <span className="font-heading font-semibold text-base text-[#0B211A]">{item.q}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#0B211A] shrink-0 transition-transform duration-200 ${
                      open ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {open && (
                  <div className="px-6 pb-5 pt-1 text-sm text-[#3A3A3A] leading-relaxed border-t border-[#0B211A]/10">
                    {item.a}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#0B211A] text-white border-t-2 border-[#0B211A] py-8 px-4 sm:px-8">
        <div className="max-w-[1280px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-sm">
          <div className="inline-flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-[#D6FF3F] text-[#0B211A] font-heading font-bold flex items-center justify-center">
              S
            </span>
            <span className="font-heading font-bold text-white">SkillSetu</span>
          </div>
          <span className="text-white/90 text-center">
            Indian Campus at Golden Hour · Built for Engineering &amp; Degree Placements
          </span>
          <Button variant="lime" size="sm" onClick={() => setActiveView('auth')}>
            Sign In / Register
          </Button>
        </div>
      </footer>
    </div>
  );
}
