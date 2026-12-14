import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

export type UserRole = 'STUDENT' | 'PLACEMENT_OFFICER' | 'ADMIN';

export interface UserRecord {
  id: string;
  email: string;
  password_hash: string;
  role: UserRole;
  is_verified: boolean;
  is_active: boolean;
  full_name: string;
  college: string;
  branch: string;
  graduation_year: number;
  cgpa: number;
  linkedin_url: string;
  github_url: string;
  photo_url: string;
  resume_url: string;
  skills: string[];
  xp: number;
  level: number;
  streak_days: number;
  readiness_checklist: {
    ats_done: boolean;
    linkedin_done: boolean;
    github_done: boolean;
    projects_done: boolean;
    mock_done: boolean;
  };
  reminder_time: string;
  created_at: string;
}

export interface DBSchema {
  users: UserRecord[];
  token_blacklist: Array<{ jti: string; expires_at: number }>;
  action_tokens: Array<{ token_hash: string; user_id: string; purpose: 'EMAIL_VERIFY' | 'PASSWORD_RESET'; expires_at: number; used: boolean }>;
  audit_logs: Array<{ id: string; user_id: string | null; action: string; ip: string; details: string; created_at: string }>;
  skill_analyses: any[];
  roadmaps: any[];
  assessment_attempts: any[];
  interview_attempts: any[];
  campus_jobs: any[];
  custom_assessments: any[];
}

const DATA_FILE = path.resolve(process.cwd(), '.data/skillsetu_db.json');

function seedInitialData(): DBSchema {
  const demoStudentPass = bcrypt.hashSync('Student@2026', 12);
  const demoOfficerPass = bcrypt.hashSync('Officer@2026', 12);

  const users: UserRecord[] = [
    {
      id: 'usr-kislay-001',
      email: 'kislay@nit.edu.in',
      password_hash: demoStudentPass,
      role: 'STUDENT',
      is_verified: true,
      is_active: true,
      full_name: 'Kislay Raj',
      college: 'NIT Trichy',
      branch: 'CSE',
      graduation_year: 2026,
      cgpa: 8.6,
      linkedin_url: 'https://linkedin.com/in/kislayraj',
      github_url: 'https://github.com/kislayraj',
      photo_url: '/src/assets/images/avatar_student_kislay_1797249754964.jpg',
      resume_url: '',
      skills: ['Java', 'Python', 'Data Structures', 'Algorithms', 'React', 'TypeScript', 'SQL', 'PostgreSQL', 'Git', 'REST API', 'DBMS', 'Operating Systems', 'Object-Oriented Programming', 'Spring Boot'],
      xp: 640,
      level: 3,
      streak_days: 9,
      readiness_checklist: { ats_done: true, linkedin_done: true, github_done: true, projects_done: true, mock_done: false },
      reminder_time: '20:00',
      created_at: new Date().toISOString(),
    },
    {
      id: 'usr-ananya-002',
      email: 'ananya.sharma@vit.ac.in',
      password_hash: demoStudentPass,
      role: 'STUDENT',
      is_verified: true,
      is_active: true,
      full_name: 'Ananya Sharma',
      college: 'VIT Vellore',
      branch: 'IT',
      graduation_year: 2026,
      cgpa: 9.1,
      linkedin_url: 'https://linkedin.com/in/ananyasharma',
      github_url: 'https://github.com/ananyasharma',
      photo_url: '/src/assets/images/avatar_student_ananya_1797249755624.jpg',
      resume_url: '',
      skills: ['Python', 'FastAPI', 'PostgreSQL', 'React', 'Docker', 'AWS', 'Data Structures', 'Algorithms', 'Redis', 'SQL'],
      xp: 920,
      level: 4,
      streak_days: 14,
      readiness_checklist: { ats_done: true, linkedin_done: true, github_done: true, projects_done: true, mock_done: true },
      reminder_time: '19:30',
      created_at: new Date().toISOString(),
    },
    {
      id: 'usr-rohan-003',
      email: 'rohan.verma@nitk.edu.in',
      password_hash: demoStudentPass,
      role: 'STUDENT',
      is_verified: true,
      is_active: true,
      full_name: 'Rohan Verma',
      college: 'NIT Surathkal',
      branch: 'MCA',
      graduation_year: 2026,
      cgpa: 7.9,
      linkedin_url: 'https://linkedin.com/in/rohanverma',
      github_url: 'https://github.com/rohanverma',
      photo_url: '',
      resume_url: '',
      skills: ['JavaScript', 'React', 'Node.js', 'Express.js', 'MongoDB', 'HTML5', 'CSS3', 'Git'],
      xp: 310,
      level: 2,
      streak_days: 4,
      readiness_checklist: { ats_done: true, linkedin_done: false, github_done: true, projects_done: false, mock_done: false },
      reminder_time: '21:00',
      created_at: new Date().toISOString(),
    },
    {
      id: 'usr-priya-004',
      email: 'priya.nair@srmist.edu.in',
      password_hash: demoStudentPass,
      role: 'STUDENT',
      is_verified: true,
      is_active: true,
      full_name: 'Priya Nair',
      college: 'SRM Institute of Science & Tech',
      branch: 'ECE',
      graduation_year: 2026,
      cgpa: 8.2,
      linkedin_url: 'https://linkedin.com/in/priyanair',
      github_url: 'https://github.com/priyanair',
      photo_url: '',
      resume_url: '',
      skills: ['Python', 'SQL', 'Pandas', 'Power BI', 'Microsoft Excel', 'Statistics', 'Data Analysis'],
      xp: 480,
      level: 2,
      streak_days: 6,
      readiness_checklist: { ats_done: true, linkedin_done: true, github_done: false, projects_done: true, mock_done: false },
      reminder_time: '20:30',
      created_at: new Date().toISOString(),
    },
    {
      id: 'usr-tpo-001',
      email: 'tpo@nit.edu.in',
      password_hash: demoOfficerPass,
      role: 'PLACEMENT_OFFICER',
      is_verified: true,
      is_active: true,
      full_name: 'Dr. Arvind Mehta',
      college: 'NIT Trichy',
      branch: 'Training & Placement Cell',
      graduation_year: 2026,
      cgpa: 9.0,
      linkedin_url: 'https://linkedin.com/in/arvindmehta-tpo',
      github_url: '',
      photo_url: '/src/assets/images/avatar_placement_officer_1797249756035.jpg',
      resume_url: '',
      skills: ['Campus Recruiting', 'Technical Assessment', 'Placement Analytics'],
      xp: 0,
      level: 1,
      streak_days: 1,
      readiness_checklist: { ats_done: true, linkedin_done: true, github_done: true, projects_done: true, mock_done: true },
      reminder_time: '09:00',
      created_at: new Date().toISOString(),
    },
  ];

  const skill_analyses = [
    {
      id: 'ana-seed-1',
      user_id: 'usr-kislay-001',
      company_name: 'Flipkart',
      role_title: 'SDE-1 (Software Development Engineer)',
      match_score: 76.4,
      cosine_similarity: 64.2,
      matched_skills: [
        { name: 'Java', category: 'Languages', frequency: 2 },
        { name: 'Data Structures', category: 'CS Fundamentals', frequency: 2 },
        { name: 'Algorithms', category: 'CS Fundamentals', frequency: 1 },
        { name: 'DBMS', category: 'CS Fundamentals', frequency: 1 },
        { name: 'Operating Systems', category: 'CS Fundamentals', frequency: 1 },
        { name: 'REST API', category: 'Backend', frequency: 1 },
        { name: 'PostgreSQL', category: 'Databases', frequency: 1 },
      ],
      partial_skills: [
        { name: 'Design Patterns', category: 'CS Fundamentals', matched_via: 'Object-Oriented Programming', priority: 'Medium' },
      ],
      missing_skills: [
        { name: 'Low-Level Design', category: 'CS Fundamentals', frequency: 2, priority: 'High' },
        { name: 'Redis', category: 'Databases', frequency: 1, priority: 'High' },
        { name: 'Apache Kafka', category: 'Backend', frequency: 1, priority: 'High' },
      ],
      category_breakdown: [
        { category: 'CS Fundamentals', required: 5, matched: 3.5, percent: 70 },
        { category: 'Backend', required: 2, matched: 1, percent: 50 },
        { category: 'Databases', required: 2, matched: 1, percent: 50 },
        { category: 'Languages', required: 1, matched: 1, percent: 100 },
      ],
      salary_range_lpa: '18.0 - 34.0 LPA',
      readiness_badge: 'Almost There',
      created_at: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: 'ana-seed-2',
      user_id: 'usr-ananya-002',
      company_name: 'Razorpay',
      role_title: 'SDE-1 (Payments Infrastructure)',
      match_score: 82.0,
      cosine_similarity: 70.5,
      matched_skills: [{ name: 'Python', category: 'Languages', frequency: 1 }, { name: 'PostgreSQL', category: 'Databases', frequency: 1 }],
      partial_skills: [],
      missing_skills: [{ name: 'Apache Kafka', category: 'Backend', frequency: 1, priority: 'High' }, { name: 'Kubernetes', category: 'Cloud & DevOps', frequency: 1, priority: 'High' }],
      category_breakdown: [{ category: 'Backend', required: 3, matched: 2, percent: 67 }],
      salary_range_lpa: '18.0 - 34.0 LPA',
      readiness_badge: 'Interview Ready',
      created_at: new Date(Date.now() - 43200000).toISOString(),
    },
    {
      id: 'ana-seed-3',
      user_id: 'usr-rohan-003',
      company_name: 'TCS',
      role_title: 'TCS Digital (Systems Engineer)',
      match_score: 54.0,
      cosine_similarity: 44.0,
      matched_skills: [{ name: 'JavaScript', category: 'Languages', frequency: 1 }, { name: 'Git', category: 'Cloud & DevOps', frequency: 1 }],
      partial_skills: [],
      missing_skills: [{ name: 'Data Structures', category: 'CS Fundamentals', frequency: 2, priority: 'High' }, { name: 'SQL', category: 'Languages', frequency: 2, priority: 'High' }, { name: 'DBMS', category: 'CS Fundamentals', frequency: 1, priority: 'High' }],
      category_breakdown: [{ category: 'CS Fundamentals', required: 3, matched: 0, percent: 0 }],
      salary_range_lpa: '6.5 - 10.5 LPA',
      readiness_badge: 'Foundation Building',
      created_at: new Date(Date.now() - 36000000).toISOString(),
    },
  ];

  const assessment_attempts = [
    {
      id: 'att-seed-1',
      user_id: 'usr-kislay-001',
      mode: 'Company Specific',
      company_pattern: 'TCS NQT',
      score_percent: 84,
      time_taken_seconds: 1620,
      tab_switches: 0,
      topic_breakdown: { DSA: 90, DBMS: 85, OS: 80, Aptitude: 80 },
      certificate_id: 'SS-NQT84KIS',
      created_at: new Date(Date.now() - 172800000).toISOString(),
    },
    {
      id: 'att-seed-2',
      user_id: 'usr-ananya-002',
      mode: 'Timed Mock (60 min)',
      company_pattern: 'General',
      score_percent: 91,
      time_taken_seconds: 2100,
      tab_switches: 0,
      topic_breakdown: { DSA: 95, DBMS: 90, OS: 88, OOP: 92 },
      certificate_id: 'SS-MOCK91ANA',
      created_at: new Date(Date.now() - 150000000).toISOString(),
    },
    {
      id: 'att-seed-3',
      user_id: 'usr-rohan-003',
      mode: 'Practice',
      company_pattern: 'Accenture Pattern',
      score_percent: 68,
      time_taken_seconds: 1940,
      tab_switches: 1,
      topic_breakdown: { DSA: 60, DBMS: 70, OOP: 75, Aptitude: 67 },
      certificate_id: 'SS-ACC68ROH',
      created_at: new Date(Date.now() - 120000000).toISOString(),
    },
  ];

  return {
    users,
    token_blacklist: [],
    action_tokens: [],
    audit_logs: [
      { id: crypto.randomUUID(), user_id: 'usr-kislay-001', action: 'SEED_INITIALIZED', ip: '127.0.0.1', details: 'Batch data ready', created_at: new Date().toISOString() },
    ],
    skill_analyses,
    roadmaps: [],
    assessment_attempts,
    interview_attempts: [],
    campus_jobs: [],
    custom_assessments: [],
  };
}

class LocalStore {
  private data: DBSchema;

  constructor() {
    const dir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    if (fs.existsSync(DATA_FILE)) {
      try {
        this.data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
      } catch {
        this.data = seedInitialData();
        this.save();
      }
    } else {
      this.data = seedInitialData();
      this.save();
    }

    if (!this.data.users.some((u) => u.email === 'student@demo.com')) {
      this.data.users.push({
        id: 'usr-demo-student',
        email: 'student@demo.com',
        password_hash: bcrypt.hashSync('Demo1234', 12),
        role: 'STUDENT',
        is_verified: true,
        is_active: true,
        full_name: 'Kislay Raj (Demo)',
        college: 'NIT Trichy',
        branch: 'CSE',
        graduation_year: 2026,
        cgpa: 8.6,
        linkedin_url: 'https://linkedin.com/in/kislayraj',
        github_url: 'https://github.com/kislayraj',
        photo_url: '/src/assets/images/avatar_student_kislay_1797249754964.jpg',
        resume_url: '',
        skills: ['Java', 'Python', 'React', 'TypeScript', 'SQL', 'PostgreSQL', 'Git', 'Data Structures', 'Algorithms'],
        xp: 2450,
        level: 4,
        streak_days: 12,
        readiness_checklist: { ats_done: true, linkedin_done: true, github_done: true, projects_done: true, mock_done: false },
        reminder_time: '20:00',
        created_at: new Date().toISOString(),
      });
      this.save();
    }
  }

  get db(): DBSchema {
    return this.data;
  }

  save(): void {
    fs.writeFileSync(DATA_FILE, JSON.stringify(this.data, null, 2), 'utf-8');
  }
}

export const store = new LocalStore();
