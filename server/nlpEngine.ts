import fs from 'fs';
import path from 'path';

interface SkillEntry {
  name: string;
  category: string;
  aliases: string[];
  weight: number;
}

interface ResourceEntry {
  theory?: string;
  video?: string;
  docs?: string;
  task?: string;
  mini_project?: string;
}

const DATA_DIR = path.resolve(process.cwd(), 'backend/app/data');

const ontologyRaw = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'skill_ontology.json'), 'utf-8'));
const resourcesRaw = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'learning_resources.json'), 'utf-8'));
export const REAL_JDS = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'job_descriptions.json'), 'utf-8')).jobs;
export const QUESTION_BANK = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'questions_bank.json'), 'utf-8'));
export const INTERVIEW_BANK = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'interview_bank.json'), 'utf-8'));

export const SKILL_ONTOLOGY: SkillEntry[] = ontologyRaw.skills;

const STOPWORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'for', 'from', 'has', 'have',
  'in', 'is', 'it', 'its', 'of', 'on', 'or', 'that', 'the', 'to', 'was', 'were',
  'will', 'with', 'we', 'you', 'your', 'our', 'should', 'must', 'strong', 'good',
  'knowledge', 'experience', 'skills', 'required', 'preferred', 'role', 'candidate',
  'candidates', 'years', 'work', 'working', 'ability', 'using', 'build', 'building',
  'systems', 'solutions', 'engineering', 'team', 'understanding', 'fundamentals',
]);

const PARTIAL_SIBLING_GROUPS: string[][] = [
  ['React', 'Next.js', 'Angular', 'Vue.js', 'Svelte'],
  ['JavaScript', 'TypeScript'],
  ['PostgreSQL', 'MySQL', 'Oracle DB', 'Microsoft SQL Server', 'SQLite'],
  ['Node.js', 'Express.js', 'FastAPI', 'Django', 'Spring Boot', 'NestJS'],
  ['AWS', 'Microsoft Azure', 'Google Cloud Platform'],
  ['Docker', 'Kubernetes'],
  ['Power BI', 'Tableau', 'Microsoft Excel'],
  ['PyTorch', 'TensorFlow', 'Scikit-learn'],
  ['Redux', 'Zustand', 'React Query'],
  ['Java', 'C++', 'Python', 'Go'],
  ['Unit Testing', 'Integration Testing', 'Playwright', 'Selenium', 'Cypress'],
];

const canonicalMap = new Map<string, SkillEntry>();
const aliasToCanonical = new Map<string, string>();

for (const s of SKILL_ONTOLOGY) {
  canonicalMap.set(s.name, s);
  aliasToCanonical.set(s.name.toLowerCase(), s.name);
  for (const alias of s.aliases || []) {
    aliasToCanonical.set(alias.toLowerCase(), s.name);
  }
}

const sortedAliases = Array.from(aliasToCanonical.keys()).sort((a, b) => b.length - a.length);

export function cleanText(text: string): string {
  return text
    .replace(/<[^>]+>/g, ' ')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeSkill(raw: string): string {
  const key = raw.trim().toLowerCase();
  return aliasToCanonical.get(key) || raw.trim();
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function extractSkillsWithFreq(text: string): Record<string, number> {
  const lowered = ` ${cleanText(text).toLowerCase()} `;
  const found: Record<string, number> = {};
  for (const alias of sortedAliases) {
    const pattern = new RegExp(`(?<![a-z0-9])${escapeRegExp(alias)}(?![a-z0-9])`, 'g');
    const matches = lowered.match(pattern);
    if (matches && matches.length > 0) {
      const canonical = aliasToCanonical.get(alias)!;
      found[canonical] = (found[canonical] || 0) + matches.length;
    }
  }
  return found;
}

export function extractRakeKeywords(text: string, topK = 12): Array<{ phrase: string; score: number }> {
  const sentences = text.toLowerCase().split(/[.!?,;:\n()[\]/]+/);
  const phrases: string[][] = [];
  for (const sent of sentences) {
    const tokens = sent.match(/[a-z0-9+#.-]+/g) || [];
    let current: string[] = [];
    for (const tok of tokens) {
      if (STOPWORDS.has(tok) || tok.length <= 1) {
        if (current.length > 0) {
          phrases.push(current);
          current = [];
        }
      } else {
        current.push(tok);
      }
    }
    if (current.length > 0) phrases.push(current);
  }

  const freq: Record<string, number> = {};
  const degree: Record<string, number> = {};
  for (const phrase of phrases) {
    for (const w of phrase) {
      freq[w] = (freq[w] || 0) + 1;
      degree[w] = (degree[w] || 0) + phrase.length - 1;
    }
  }

  const wordScore: Record<string, number> = {};
  for (const w of Object.keys(freq)) {
    wordScore[w] = (degree[w] + freq[w]) / freq[w];
  }

  const phraseScores: Record<string, number> = {};
  for (const phrase of phrases) {
    if (phrase.length >= 1 && phrase.length <= 4) {
      const key = phrase.join(' ');
      phraseScores[key] = phrase.reduce((acc, w) => acc + (wordScore[w] || 0), 0);
    }
  }

  return Object.entries(phraseScores)
    .sort((a, b) => b[1] - a[1])
    .slice(0, topK)
    .map(([phrase, score]) => ({ phrase, score: Number(score.toFixed(2)) }));
}

function computeTfidfCosine(tokensA: string[], tokensB: string[]): number {
  if (tokensA.length === 0 || tokensB.length === 0) return 0;
  const vocab = new Set([...tokensA, ...tokensB]);
  const docs = [tokensA, tokensB];
  const nDocs = 2;

  const tfidf = (tokens: string[]) => {
    const tf: Record<string, number> = {};
    for (const t of tokens) tf[t] = (tf[t] || 0) + 1;
    const vec: Record<string, number> = {};
    for (const t of vocab) {
      if (tf[t]) {
        const df = docs.filter((d) => d.includes(t)).length;
        const idf = Math.log((nDocs + 1) / (df + 1)) + 1;
        vec[t] = (tf[t] / tokens.length) * idf;
      }
    }
    return vec;
  };

  const va = tfidf(tokensA);
  const vb = tfidf(tokensB);
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (const k of vocab) {
    const a = va[k] || 0;
    const b = vb[k] || 0;
    dot += a * b;
    normA += a * a;
    normB += b * b;
  }
  if (normA === 0 || normB === 0) return 0;
  return Number((dot / (Math.sqrt(normA) * Math.sqrt(normB))).toFixed(4));
}

function findPartialMatch(targetSkill: string, userSet: Set<string>): string | null {
  for (const group of PARTIAL_SIBLING_GROUPS) {
    if (group.includes(targetSkill)) {
      const match = group.find((g) => userSet.has(g));
      if (match) return match;
    }
  }
  return null;
}

export function analyzeSkillGap(jdText: string, userSkills: string[], companyName = '', roleTitle = '') {
  const cleanedJd = cleanText(jdText);
  const jdFreq = extractSkillsWithFreq(cleanedJd);
  const rakeKeywords = extractRakeKeywords(cleanedJd, 12);
  const userSet = new Set(userSkills.map(normalizeSkill).filter(Boolean));

  const matchedSkills: Array<{ name: string; category: string; frequency: number }> = [];
  const partialSkills: Array<{ name: string; category: string; matched_via: string; priority: string }> = [];
  const missingSkills: Array<{ name: string; category: string; frequency: number; priority: string }> = [];
  const categoryStats: Record<string, { required: number; matched: number }> = {};

  let totalWeight = 0;
  let earnedWeight = 0;

  const sortedJdSkills = Object.entries(jdFreq).sort((a, b) => b[1] - a[1]);
  for (const [skillName, freq] of sortedJdSkills) {
    const meta = canonicalMap.get(skillName) || { category: 'CS Fundamentals', weight: 3 };
    const cat = meta.category;
    const weight = meta.weight || 3;
    totalWeight += weight;

    if (!categoryStats[cat]) categoryStats[cat] = { required: 0, matched: 0 };
    categoryStats[cat].required += 1;

    const priority = freq >= 2 || weight >= 5 ? 'High' : weight >= 4 ? 'Medium' : 'Low';

    if (userSet.has(skillName)) {
      earnedWeight += weight;
      categoryStats[cat].matched += 1;
      matchedSkills.push({ name: skillName, category: cat, frequency: freq });
    } else {
      const sibling = findPartialMatch(skillName, userSet);
      if (sibling) {
        earnedWeight += weight * 0.55;
        categoryStats[cat].matched += 0.5;
        partialSkills.push({ name: skillName, category: cat, matched_via: sibling, priority });
      } else {
        missingSkills.push({ name: skillName, category: cat, frequency: freq, priority });
      }
    }
  }

  const jdTokens = [
    ...Object.keys(jdFreq).map((s) => s.toLowerCase()),
    ...(cleanedJd.toLowerCase().match(/[a-z0-9+#]+/g) || []).filter((t) => !STOPWORDS.has(t)),
  ];
  const userTokens = Array.from(userSet).map((s) => s.toLowerCase());
  const cosine = computeTfidfCosine(userTokens, jdTokens);

  const ontologyScore = totalWeight > 0 ? (earnedWeight / totalWeight) * 100 : 50;
  const matchScore = Number(Math.min(100, Math.max(5, ontologyScore * 0.8 + cosine * 100 * 0.2)).toFixed(1));

  const readinessBadge =
    matchScore >= 80
      ? 'Interview Ready'
      : matchScore >= 60
      ? 'Almost There'
      : matchScore >= 40
      ? 'Foundation Building'
      : 'Early Prep Stage';

  const roleLower = `${companyName} ${roleTitle}`.toLowerCase();
  let salaryRange = '4.0 - 7.5 LPA';
  if (/atlassian|microsoft|amazon|flipkart|cred|zeta|razorpay|phonepe/.test(roleLower)) {
    salaryRange = '18.0 - 34.0 LPA';
  } else if (/prime|sp|specialist|oracle|sap|cisco|freshworks|meesho/.test(roleLower)) {
    salaryRange = '9.5 - 18.0 LPA';
  } else if (/digital|dse|deloitte|zoho|genc next|analyst/.test(roleLower)) {
    salaryRange = '6.5 - 10.5 LPA';
  }

  const categoryBreakdown = Object.entries(categoryStats).map(([category, vals]) => ({
    category,
    required: vals.required,
    matched: Number(vals.matched.toFixed(1)),
    percent: vals.required ? Math.round((vals.matched / vals.required) * 100) : 0,
  }));

  return {
    match_score: matchScore,
    cosine_similarity: Number((cosine * 100).toFixed(1)),
    matched_skills: matchedSkills,
    partial_skills: partialSkills,
    missing_skills: missingSkills,
    category_breakdown: categoryBreakdown,
    rake_keywords: rakeKeywords,
    salary_range_lpa: salaryRange,
    readiness_badge: readinessBadge,
  };
}

export function generateRoadmapTasks(targetRole: string, missingSkills: string[], durationWeeks = 8) {
  const queue = missingSkills.map(normalizeSkill).filter(Boolean);
  const skillsQueue = queue.length > 0 ? queue : ['Data Structures', 'Algorithms', 'SQL', 'System Design', 'Git'];
  const bySkill: Record<string, ResourceEntry> = resourcesRaw.resources_by_skill || {};
  const byCat: Record<string, ResourceEntry> = resourcesRaw.resources_by_category || {};

  const tasks = [];
  let dayCounter = 1;
  for (let week = 1; week <= durationWeeks; week++) {
    for (let dayInWeek = 1; dayInWeek <= 5; dayInWeek++) {
      const skill = skillsQueue[(dayCounter - 1) % skillsQueue.length];
      const cat = canonicalMap.get(skill)?.category || 'CS Fundamentals';
      const skillRes = bySkill[skill] || {};
      const catRes = byCat[cat] || byCat['CS Fundamentals'] || {};
      const isProject = dayInWeek === 5;

      tasks.push({
        id: `task-w${week}-d${dayInWeek}`,
        week,
        day: dayCounter,
        skill,
        category: cat,
        topic: isProject ? `Week ${week} Mini-Project: ${skill} Capstone` : `${skill}: Core Patterns & Interview Drills`,
        theory_15m: skillRes.theory || `Review core architecture, tradeoffs, and top 5 interview concepts of ${skill} (${cat}).`,
        video_url: skillRes.video || catRes.video || 'https://www.youtube.com/watch?v=8hly31xKli0',
        docs_url: skillRes.docs || catRes.docs || 'https://roadmap.sh',
        practice_task: skillRes.task || `Solve 3 targeted problems or build a verified module demonstrating ${skill}.`,
        mini_project: isProject ? skillRes.mini_project || catRes.mini_project || `Build a practical ${skill} mini project for ${targetRole}.` : '',
        is_mini_project: isProject,
        xp: isProject ? 120 : 50,
        completed: false,
      });
      dayCounter += 1;
    }
  }
  return tasks;
}

export function extractPdfTextFromBuffer(buf: Buffer): string {
  // Lightweight pure-JS PDF text extractor for ASCII/UTF-8 text streams in standard text-based PDFs
  const raw = buf.toString('latin1');
  const chunks: string[] = [];
  const tjMatches = raw.match(/\(([^()\\]{2,200})\)\s*Tj/g) || [];
  for (const m of tjMatches) {
    const inner = m.slice(1, m.lastIndexOf(')'));
    chunks.push(inner);
  }
  if (chunks.length < 5) {
    const printable = raw.replace(/[^\x20-\x7E\n]/g, ' ').replace(/\s+/g, ' ');
    return printable.slice(0, 12000);
  }
  return chunks.join(' ');
}
