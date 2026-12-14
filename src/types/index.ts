export type UserRole = 'STUDENT' | 'PLACEMENT_OFFICER' | 'ADMIN';

export interface UserProfile {
  id: string;
  email: string;
  role: UserRole;
  is_verified: boolean;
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
}

export interface JobDescriptionItem {
  id: string;
  company: string;
  role: string;
  tier: string;
  location: string;
  salary_min_lpa: number;
  salary_max_lpa: number;
  min_cgpa: number;
  eligibility?: string;
  jd_text: string;
}

export interface SkillAnalysisResult {
  id?: string;
  analysis_id?: string;
  company_name: string;
  role_title: string;
  match_score: number;
  cosine_similarity: number;
  matched_skills: Array<{ name: string; category: string; frequency: number }>;
  partial_skills: Array<{ name: string; category: string; matched_via: string; priority: string }>;
  missing_skills: Array<{ name: string; category: string; frequency: number; priority: string }>;
  category_breakdown: Array<{ category: string; required: number; matched: number; percent: number }>;
  rake_keywords?: Array<{ phrase: string; score: number }>;
  salary_range_lpa: string;
  readiness_badge: string;
  created_at?: string;
}

export interface RoadmapTask {
  id: string;
  week: number;
  day: number;
  skill: string;
  category: string;
  topic: string;
  theory_15m: string;
  video_url: string;
  docs_url: string;
  practice_task: string;
  mini_project: string;
  is_mini_project: boolean;
  xp: number;
  completed: boolean;
}

export interface RoadmapData {
  id: string;
  title: string;
  target_role: string;
  duration_weeks: number;
  target_date: string;
  tasks: RoadmapTask[];
}

export interface MCQQuestion {
  id: string;
  topic: string;
  difficulty: string;
  companyTag: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface CodingProblem {
  id: string;
  title: string;
  difficulty: string;
  topic: string;
  companyTag: string;
  description: string;
  constraints: string;
  examples: Array<{ input: string; output: string }>;
  starterCode: { python: string; java: string; cpp: string };
  testCases: Array<{ input: Record<string, unknown>; expected: unknown; isHidden: boolean }>;
}

export interface InterviewQuestion {
  id: string;
  company: string;
  category: 'HR' | 'Technical' | 'System Design' | 'Behavioral';
  difficulty: string;
  question: string;
  idealAnswer: string;
}

export interface AptitudeQuestion {
  id: string;
  section: 'Quantitative' | 'Logical' | 'Verbal';
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}
