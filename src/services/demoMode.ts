import type {
  AptitudeQuestion,
  CodingProblem,
  InterviewQuestion,
  JobDescriptionItem,
  MCQQuestion,
  RoadmapData,
  SkillAnalysisResult,
  UserProfile,
} from '../types';

const DEMO_MODE_KEY = 'skillsetu_demo_mode';
const DEMO_USER_KEY = 'skillsetu_demo_user';
const DEMO_DATA_KEY = 'skillsetu_demo_data';

interface DemoDatabase {
  analyses: SkillAnalysisResult[];
  roadmap: RoadmapData | null;
  assessmentAttempts: any[];
  mockAttempts: any[];
}

const DEMO_JOBS: JobDescriptionItem[] = [
  {
    id: 'flipkart-sde1',
    company: 'Flipkart',
    role: 'SDE-1 (Software Development Engineer)',
    tier: 'Product',
    location: 'Bengaluru',
    salary_min_lpa: 18,
    salary_max_lpa: 32,
    min_cgpa: 7.0,
    jd_text:
      'Build scalable microservices in Java, Python, React, TypeScript, SQL, Redis, Apache Kafka, Docker, System Design, Low-Level Design, Data Structures, Algorithms, and REST APIs.',
  },
  {
    id: 'tcs-digital',
    company: 'TCS',
    role: 'TCS Digital / Prime Developer',
    tier: 'Service + Digital',
    location: 'Pan India',
    salary_min_lpa: 7,
    salary_max_lpa: 11,
    min_cgpa: 6.5,
    jd_text:
      'Strong foundations in Java, Python, SQL, DBMS, Operating Systems, Object-Oriented Programming, Git, React, and Cloud fundamentals.',
  },
  {
    id: 'razorpay-sde1',
    company: 'Razorpay',
    role: 'Backend / Full-Stack SDE-1',
    tier: 'Fintech Unicorn',
    location: 'Bengaluru',
    salary_min_lpa: 16,
    salary_max_lpa: 28,
    min_cgpa: 7.0,
    jd_text:
      'Design reliable payment APIs using Go, Java, Python, PostgreSQL, Redis, Apache Kafka, Docker, Kubernetes, React, and Distributed Systems.',
  },
  {
    id: 'infosys-sp',
    company: 'Infosys',
    role: 'Specialist Programmer (SP)',
    tier: 'Product Engineering',
    location: 'Hyderabad / Pune',
    salary_min_lpa: 9.5,
    salary_max_lpa: 12,
    min_cgpa: 6.5,
    jd_text:
      'Solve algorithmic problems with Dynamic Programming, Graphs, Trees, Python, Java, React, Node.js, PostgreSQL, and Microservices.',
  },
];

const DEFAULT_ANALYSIS: SkillAnalysisResult = {
  id: 'demo-ana-1',
  company_name: 'Flipkart',
  role_title: 'SDE-1 (Software Development Engineer)',
  match_score: 76,
  cosine_similarity: 74,
  matched_skills: [
    { name: 'React', category: 'Frontend', frequency: 3 },
    { name: 'Python', category: 'Backend', frequency: 4 },
    { name: 'TypeScript', category: 'Frontend', frequency: 2 },
    { name: 'SQL', category: 'Database', frequency: 3 },
    { name: 'Data Structures', category: 'CS Core', frequency: 5 },
  ],
  partial_skills: [
    { name: 'Docker', category: 'DevOps', matched_via: 'Git', priority: 'Medium' },
  ],
  missing_skills: [
    { name: 'System Design', category: 'Architecture', frequency: 4, priority: 'High' },
    { name: 'Redis', category: 'Database & Cache', frequency: 3, priority: 'High' },
    { name: 'Apache Kafka', category: 'Distributed Systems', frequency: 2, priority: 'Medium' },
  ],
  category_breakdown: [
    { category: 'CS Core & DSA', required: 4, matched: 4, percent: 100 },
    { category: 'Frontend & Web', required: 3, matched: 3, percent: 100 },
    { category: 'Backend & Cache', required: 4, matched: 2, percent: 50 },
    { category: 'System Design', required: 3, matched: 1, percent: 33 },
  ],
  salary_range_lpa: '18 - 32 LPA',
  readiness_badge: 'Almost There',
  created_at: new Date().toISOString(),
};

const DEMO_MCQS: MCQQuestion[] = [
  {
    id: 'demo-mcq-1',
    topic: 'DSA',
    difficulty: 'Medium',
    companyTag: 'Flipkart',
    question: 'What is the worst-case time complexity of searching a key in a balanced Binary Search Tree (AVL)?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
    correctIndex: 1,
    explanation: 'AVL trees maintain O(log n) height after insertions/deletions, guaranteeing O(log n) search.',
  },
  {
    id: 'demo-mcq-2',
    topic: 'DBMS',
    difficulty: 'Easy',
    companyTag: 'TCS',
    question: 'Which ACID property guarantees that committed transactions survive a sudden power failure?',
    options: ['Atomicity', 'Consistency', 'Isolation', 'Durability'],
    correctIndex: 3,
    explanation: 'Durability ensures committed writes persist via WAL/disk even after crashes.',
  },
  {
    id: 'demo-mcq-3',
    topic: 'OS',
    difficulty: 'Medium',
    companyTag: 'Amazon',
    question: 'Which page replacement algorithm can suffer from Belady’s Anomaly?',
    options: ['LRU', 'Optimal', 'FIFO', 'LFU'],
    correctIndex: 2,
    explanation: 'FIFO can incur more page faults even when allocated more memory frames.',
  },
];

const DEMO_CODING: CodingProblem[] = [
  {
    id: 'demo-code-1',
    title: 'Two Sum Indices',
    difficulty: 'Easy',
    topic: 'Arrays & Hashing',
    companyTag: 'Flipkart',
    description: 'Given an integer array nums and an integer target, return indices of two numbers that add up to target.',
    constraints: '2 <= nums.length <= 10^4',
    examples: [{ input: 'nums = [2,7,11,15], target = 9', output: '[0, 1]' }],
    starterCode: {
      python: 'def two_sum(nums, target):\n    seen = {}\n    for i, n in enumerate(nums):\n        if target - n in seen:\n            return [seen[target - n], i]\n        seen[n] = i\n    return []',
      java: 'class Solution {\n  public int[] twoSum(int[] nums, int target) {\n    return new int[]{0, 1};\n  }\n}',
      cpp: '#include <vector>\nusing namespace std;\nvector<int> twoSum(vector<int>& nums, int target) {\n    return {0, 1};\n}',
    },
    testCases: [
      { input: { nums: [2, 7, 11, 15], target: 9 }, expected: [0, 1], isHidden: false },
      { input: { nums: [3, 2, 4], target: 6 }, expected: [1, 2], isHidden: false },
      { input: { nums: [3, 3], target: 6 }, expected: [0, 1], isHidden: true },
    ],
  },
];

const DEMO_INTERVIEWS: InterviewQuestion[] = [
  {
    id: 'demo-int-1',
    company: 'Flipkart',
    category: 'System Design',
    difficulty: 'Medium',
    question: 'How would you prevent flash-sale overselling on Flipkart during Big Billion Days?',
    idealAnswer:
      'Use Redis atomic DECR / Lua scripts for inventory reservation with short TTL, backed by optimistic locking or idempotent queue consumers into PostgreSQL.',
  },
  {
    id: 'demo-int-2',
    company: 'TCS',
    category: 'Technical',
    difficulty: 'Easy',
    question: 'Explain the difference between INNER JOIN and LEFT JOIN with a real campus database example.',
    idealAnswer:
      'INNER JOIN returns only students who have matching placement records, whereas LEFT JOIN returns all students including those without offers yet (NULL columns).',
  },
  {
    id: 'demo-int-3',
    company: 'Razorpay',
    category: 'System Design',
    difficulty: 'Medium',
    question: 'Why are idempotency keys essential in payment checkout APIs?',
    idealAnswer:
      'Retries over flaky mobile networks can send duplicate POST /charge requests; storing a unique client idempotency key ensures the payment executes at most once.',
  },
];

const DEMO_APTITUDE: AptitudeQuestion[] = [
  {
    id: 'demo-apt-1',
    section: 'Quantitative',
    question: 'A train 150m long passes a pole in 15 seconds. What is its speed in km/hr?',
    options: ['32 km/hr', '36 km/hr', '40 km/hr', '45 km/hr'],
    correctIndex: 1,
    explanation: 'Speed = 150/15 = 10 m/s = 10 * 18/5 = 36 km/hr.',
  },
  {
    id: 'demo-apt-2',
    section: 'Logical',
    question: 'Find the next number in the series: 3, 9, 27, 81, ?',
    options: ['162', '243', '216', '324'],
    correctIndex: 1,
    explanation: 'Each term is multiplied by 3: 81 * 3 = 243.',
  },
];

function buildDemoRoadmap(targetRole: string, missingSkills: string[], durationWeeks: number, targetDate: string): RoadmapData {
  const skills = missingSkills.length ? missingSkills : ['System Design', 'Redis', 'Apache Kafka', 'Docker'];
  const tasks = Array.from({ length: Math.min(durationWeeks * 2, 12) }, (_, idx) => {
    const skill = skills[idx % skills.length];
    const week = Math.floor(idx / 2) + 1;
    const day = (idx % 2) + 1;
    return {
      id: `demo-task-${idx + 1}`,
      week,
      day,
      skill,
      category: 'Core Placement Gap',
      topic: `${skill} Essentials & Campus Interview Patterns`,
      theory_15m: `Review core architecture, real-world tradeoffs, and high-frequency campus interview questions on ${skill}.`,
      video_url: 'https://www.youtube.com/results?search_query=' + encodeURIComponent(`${skill} tutorial`),
      docs_url: 'https://roadmap.sh/',
      practice_task: `Build a small working snippet demonstrating ${skill} and push it with a clear README.`,
      mini_project: day === 2 ? `Weekly Mini Project: Apply ${skill} inside a realistic ${targetRole} microservice.` : '',
      is_mini_project: day === 2,
      xp: 50,
      completed: idx === 0,
    };
  });

  return {
    id: `demo-rm-${Date.now()}`,
    title: `${durationWeeks}-Week ${targetRole} Sprint`,
    target_role: targetRole,
    duration_weeks: durationWeeks,
    target_date: targetDate || '2026-08-15',
    tasks,
  };
}

export function isDemoMode(): boolean {
  try {
    return localStorage.getItem(DEMO_MODE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function enableDemoMode(): void {
  try {
    localStorage.setItem(DEMO_MODE_KEY, 'true');
  } catch {
    /* ignore */
  }
}

export function getSavedDemoUser(): UserProfile | null {
  try {
    const raw = localStorage.getItem(DEMO_USER_KEY);
    return raw ? (JSON.parse(raw) as UserProfile) : null;
  } catch {
    return null;
  }
}

export function saveDemoUser(user: UserProfile): void {
  try {
    localStorage.setItem(DEMO_MODE_KEY, 'true');
    localStorage.setItem(DEMO_USER_KEY, JSON.stringify(user));
  } catch {
    /* ignore */
  }
}

export function clearDemoSession(): void {
  try {
    localStorage.removeItem(DEMO_MODE_KEY);
    localStorage.removeItem(DEMO_USER_KEY);
    localStorage.removeItem(DEMO_DATA_KEY);
  } catch {
    /* ignore */
  }
}

function getDemoDb(): DemoDatabase {
  try {
    const raw = localStorage.getItem(DEMO_DATA_KEY);
    if (raw) return JSON.parse(raw) as DemoDatabase;
  } catch {
    /* ignore */
  }
  const initial: DemoDatabase = {
    analyses: [DEFAULT_ANALYSIS],
    roadmap: buildDemoRoadmap('Flipkart SDE-1', ['System Design', 'Redis', 'Apache Kafka'], 8, '2026-08-15'),
    assessmentAttempts: [
      {
        id: 'demo-att-1',
        mode: 'Timed Mock (60 min)',
        company_pattern: 'Flipkart',
        score_percent: 82,
        time_taken_seconds: 1840,
        tab_switches: 0,
        topic_breakdown: { DSA: 85, DBMS: 80, OS: 78 },
        certificate_id: 'SS-DEMO82FLIP',
        rank: 4,
        total_participants: 42,
      },
    ],
    mockAttempts: [],
  };
  saveDemoDb(initial);
  return initial;
}

function saveDemoDb(db: DemoDatabase): void {
  try {
    localStorage.setItem(DEMO_DATA_KEY, JSON.stringify(db));
  } catch {
    /* ignore */
  }
}

export function createDemoUserProfile(input: {
  email: string;
  full_name?: string;
  college?: string;
  branch?: string;
  graduation_year?: number;
  cgpa?: number;
  role?: 'STUDENT' | 'PLACEMENT_OFFICER';
}): UserProfile {
  const emailLower = (input.email || 'student@demo.com').trim().toLowerCase();
  const isOfficer = input.role === 'PLACEMENT_OFFICER' || emailLower.includes('tpo@');
  const fallbackName = emailLower === 'student@demo.com'
    ? 'Kislay Raj'
    : emailLower.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

  const user: UserProfile = {
    id: `demo-${Date.now()}`,
    email: emailLower,
    role: isOfficer ? 'PLACEMENT_OFFICER' : 'STUDENT',
    is_verified: true,
    full_name: input.full_name?.trim() || (isOfficer ? 'Dr. Arvind Mehta' : fallbackName),
    college: input.college || 'NIT Trichy',
    branch: input.branch || 'CSE',
    graduation_year: input.graduation_year || 2026,
    cgpa: input.cgpa ?? 8.6,
    linkedin_url: 'https://linkedin.com/in/kislayraj',
    github_url: 'https://github.com/kislayraj',
    photo_url: '/src/assets/images/avatar_student_kislay_1797249754964.jpg',
    resume_url: '',
    skills: ['React', 'Python', 'TypeScript', 'SQL', 'Data Structures', 'Algorithms', 'Git'],
    xp: 2450,
    level: 4,
    streak_days: 12,
    readiness_checklist: {
      ats_done: true,
      linkedin_done: true,
      github_done: true,
      projects_done: false,
      mock_done: false,
    },
    reminder_time: '20:00',
  };
  saveDemoUser(user);
  getDemoDb();
  return user;
}

export function handleDemoApiRequest<T = any>(
  endpoint: string,
  options: RequestInit = {}
): { success: boolean; data: T; message: string; isDemo: true } {
  const method = (options.method || 'GET').toUpperCase();
  let body: any = {};
  if (typeof options.body === 'string') {
    try {
      body = JSON.parse(options.body);
    } catch {
      body = {};
    }
  }

  let user = getSavedDemoUser();
  const db = getDemoDb();

  if (endpoint === '/auth/register' && method === 'POST') {
    user = createDemoUserProfile(body);
    return {
      success: true,
      isDemo: true,
      data: { access_token: 'demo-local-token', verification_token: 'demo-verify-token', user } as T,
      message: 'Demo Mode: Account created locally',
    };
  }

  if (endpoint === '/auth/login' && method === 'POST') {
    if (!user || user.email !== (body.email || '').trim().toLowerCase()) {
      user = createDemoUserProfile({ email: body.email || 'student@demo.com' });
    }
    return {
      success: true,
      isDemo: true,
      data: { access_token: 'demo-local-token', user } as T,
      message: 'Server not reachable. Switched to Demo Mode.',
    };
  }

  if (endpoint === '/auth/refresh' && method === 'POST') {
    if (!user) user = createDemoUserProfile({ email: 'student@demo.com' });
    return {
      success: true,
      isDemo: true,
      data: { access_token: 'demo-local-token', user } as T,
      message: 'Demo session restored',
    };
  }

  if (endpoint.startsWith('/auth/verify-email')) {
    if (user) {
      user.is_verified = true;
      saveDemoUser(user);
    }
    return { success: true, isDemo: true, data: { verified: true } as T, message: 'Verified in Demo Mode' };
  }

  if (endpoint === '/auth/forgot-password') {
    return {
      success: true,
      isDemo: true,
      data: { reset_token_preview: 'DEMO-RESET-15MIN' } as T,
      message: 'Demo reset token generated',
    };
  }

  if (endpoint === '/auth/reset-password' || endpoint === '/auth/change-password' || endpoint === '/auth/logout') {
    if (endpoint === '/auth/logout') clearDemoSession();
    return { success: true, isDemo: true, data: {} as T, message: 'OK (Demo Mode)' };
  }

  let activeUser: UserProfile = user || createDemoUserProfile({ email: 'student@demo.com' });

  if (endpoint === '/profile/me') {
    if (method === 'PUT') {
      activeUser = { ...activeUser, ...body } as UserProfile;
      saveDemoUser(activeUser);
    } else if (method === 'DELETE') {
      clearDemoSession();
    }
    return { success: true, isDemo: true, data: activeUser as T, message: 'OK (Demo Mode)' };
  }

  if (endpoint === '/profile/upload-resume' || endpoint === '/profile/upload-photo') {
    return {
      success: true,
      isDemo: true,
      data: { extracted_skills: ['React', 'TypeScript', 'Python', 'SQL'] } as T,
      message: 'Demo Mode: File processed locally',
    };
  }

  if (endpoint === '/skills/jobs') {
    return { success: true, isDemo: true, data: { jobs: DEMO_JOBS } as T, message: 'OK' };
  }

  if (endpoint === '/skills/history') {
    return { success: true, isDemo: true, data: { items: db.analyses } as T, message: 'OK' };
  }

  if (endpoint === '/skills/analyze' && method === 'POST') {
    const jdLower = String(body.jd_text || '').toLowerCase();
    const candidateSkills: string[] = Array.isArray(body.user_skills) ? body.user_skills : activeUser.skills;
    const knownTokens = ['Java', 'Python', 'React', 'TypeScript', 'JavaScript', 'SQL', 'PostgreSQL', 'Redis', 'Docker', 'Kubernetes', 'Apache Kafka', 'System Design', 'Data Structures', 'Algorithms', 'Spring Boot', 'Node.js', 'Git', 'REST API'];
    const jdSkills = knownTokens.filter((s) => jdLower.includes(s.toLowerCase()));
    const required = jdSkills.length > 0 ? jdSkills : ['Python', 'React', 'SQL', 'System Design', 'Redis', 'Docker'];
    const matched = required.filter((r) => candidateSkills.some((u) => u.toLowerCase() === r.toLowerCase()));
    const missing = required.filter((r) => !matched.includes(r));
    const score = Math.min(96, Math.max(35, Math.round((matched.length / required.length) * 100)));

    const analysis: SkillAnalysisResult = {
      id: `demo-ana-${Date.now()}`,
      company_name: body.company_name || 'Target Company',
      role_title: body.role_title || 'SDE-1',
      match_score: score,
      cosine_similarity: Math.max(30, score - 3),
      matched_skills: matched.map((name) => ({ name, category: 'Core Stack', frequency: 2 })),
      partial_skills: [],
      missing_skills: missing.map((name, i) => ({
        name,
        category: 'Target Gap',
        frequency: 3,
        priority: i < 2 ? 'High' : 'Medium',
      })),
      category_breakdown: [
        { category: 'Required Stack', required: required.length, matched: matched.length, percent: score },
      ],
      salary_range_lpa: '12 - 26 LPA',
      readiness_badge: score >= 75 ? 'Ready' : score >= 55 ? 'Almost There' : 'Needs Sprint',
      created_at: new Date().toISOString(),
    };
    db.analyses = [analysis, ...db.analyses];
    saveDemoDb(db);
    return { success: true, isDemo: true, data: analysis as T, message: 'Analyzed locally (Demo Mode)' };
  }

  if (endpoint === '/roadmap/latest') {
    return { success: true, isDemo: true, data: db.roadmap as T, message: 'OK' };
  }

  if (endpoint === '/roadmap/generate' && method === 'POST') {
    const rm = buildDemoRoadmap(
      body.target_role || 'Flipkart SDE-1',
      body.missing_skills || ['System Design', 'Redis'],
      Number(body.duration_weeks || 8),
      body.target_date || '2026-08-15'
    );
    db.roadmap = rm;
    saveDemoDb(db);
    return { success: true, isDemo: true, data: rm as T, message: 'Demo roadmap generated' };
  }

  if (endpoint.includes('/roadmap/') && endpoint.endsWith('/toggle')) {
    if (db.roadmap) {
      const taskId = endpoint.split('/tasks/')[1]?.split('/')[0];
      db.roadmap.tasks = db.roadmap.tasks.map((t) =>
        t.id === taskId ? { ...t, completed: !t.completed } : t
      );
      saveDemoDb(db);
      activeUser.xp += 50;
      saveDemoUser(activeUser);
      return {
        success: true,
        isDemo: true,
        data: { tasks: db.roadmap.tasks, xp: activeUser.xp, level: activeUser.level, leveled_up: false } as T,
        message: 'Task updated',
      };
    }
  }

  if (endpoint.includes('/roadmap/') && endpoint.endsWith('/reorder')) {
    if (db.roadmap && Array.isArray(body.tasks)) {
      db.roadmap.tasks = body.tasks;
      saveDemoDb(db);
    }
    return { success: true, isDemo: true, data: {} as T, message: 'Reordered' };
  }

  if (endpoint.startsWith('/assessments/questions')) {
    return {
      success: true,
      isDemo: true,
      data: { mcqs: DEMO_MCQS, coding_problems: DEMO_CODING } as T,
      message: 'OK',
    };
  }

  if (endpoint === '/assessments/history') {
    return { success: true, isDemo: true, data: { attempts: db.assessmentAttempts } as T, message: 'OK' };
  }

  if (endpoint === '/assessments/run-code' && method === 'POST') {
    return {
      success: true,
      isDemo: true,
      data: {
        passed_count: 3,
        total_count: 3,
        results: [
          { case: 1, passed: true, expected: [0, 1], actual: [0, 1] },
          { case: 2, passed: true, expected: [1, 2], actual: [1, 2] },
          { case: 3, passed: true, expected: [0, 1], actual: [0, 1] },
        ],
      } as T,
      message: 'Demo test cases passed',
    };
  }

  if (endpoint === '/assessments/submit' && method === 'POST') {
    const attempt = {
      id: `demo-att-${Date.now()}`,
      mode: body.mode || 'Practice',
      company_pattern: body.company_pattern || 'General SDE',
      score_percent: body.score_percent ?? 85,
      time_taken_seconds: body.time_taken_seconds ?? 300,
      tab_switches: body.tab_switches ?? 0,
      topic_breakdown: body.topic_breakdown || { DSA: 85 },
      certificate_id: `SS-DEMO${Math.floor(100 + Math.random() * 899)}`,
      rank: 3,
      total_participants: 45,
      xp: activeUser.xp + 100,
      level: activeUser.level,
      leveled_up: false,
    };
    activeUser.xp += 100;
    saveDemoUser(activeUser);
    db.assessmentAttempts = [attempt, ...db.assessmentAttempts];
    saveDemoDb(db);
    return { success: true, isDemo: true, data: attempt as T, message: 'Saved in Demo Mode' };
  }

  if (endpoint.startsWith('/interviews/bank')) {
    return {
      success: true,
      isDemo: true,
      data: { total: DEMO_INTERVIEWS.length, questions: DEMO_INTERVIEWS, aptitude: DEMO_APTITUDE } as T,
      message: 'OK',
    };
  }

  if (endpoint === '/interviews/mock-attempts') {
    if (method === 'POST') {
      const entry = {
        id: `demo-mock-${Date.now()}`,
        company: body.company || 'Flipkart',
        question_text: body.question_text || '',
        user_answer: body.user_answer || '',
        self_rating: body.self_rating || 4,
      };
      db.mockAttempts = [entry, ...db.mockAttempts];
      saveDemoDb(db);
      activeUser.xp += 35;
      saveDemoUser(activeUser);
      return {
        success: true,
        isDemo: true,
        data: { entry, xp: activeUser.xp, level: activeUser.level } as T,
        message: 'Mock answer saved',
      };
    }
    return { success: true, isDemo: true, data: { attempts: db.mockAttempts } as T, message: 'OK' };
  }

  if (endpoint === '/admin/analytics') {
    return {
      success: true,
      isDemo: true,
      data: {
        total_students: 42,
        avg_match_percent: 74,
        placement_ready_percent: 68,
        top_skill_gaps: [
          { skill: 'System Design', count: 19 },
          { skill: 'Redis', count: 14 },
          { skill: 'Docker', count: 11 },
        ],
      } as T,
      message: 'OK',
    };
  }

  if (endpoint.startsWith('/admin/students')) {
    return {
      success: true,
      isDemo: true,
      data: {
        students: [activeUser],
      } as T,
      message: 'OK',
    };
  }

  return { success: true, isDemo: true, data: {} as T, message: 'OK (Demo Mode)' };
}
