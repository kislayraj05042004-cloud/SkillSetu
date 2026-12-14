import json
import math
from pathlib import Path
import re
from typing import Dict, List, Set, Tuple

DATA_DIR = Path(__file__).resolve().parents[2] / "data"

STOPWORDS: Set[str] = {
    "a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "has", "have",
    "in", "is", "it", "its", "of", "on", "or", "that", "the", "to", "was", "were",
    "will", "with", "we", "you", "your", "our", "should", "must", "strong", "good",
    "knowledge", "experience", "skills", "required", "preferred", "role", "candidate",
    "candidates", "years", "work", "working", "ability", "using", "build", "building",
    "systems", "solutions", "engineering", "team", "understanding", "fundamentals",
}

PARTIAL_SIBLING_GROUPS: List[Set[str]] = [
    {"React", "Next.js", "Angular", "Vue.js", "Svelte"},
    {"JavaScript", "TypeScript"},
    {"PostgreSQL", "MySQL", "Oracle DB", "Microsoft SQL Server", "SQLite"},
    {"Node.js", "Express.js", "FastAPI", "Django", "Spring Boot", "NestJS"},
    {"AWS", "Microsoft Azure", "Google Cloud Platform"},
    {"Docker", "Kubernetes"},
    {"Power BI", "Tableau", "Microsoft Excel"},
    {"PyTorch", "TensorFlow", "Scikit-learn"},
    {"Redux", "Zustand", "React Query"},
    {"Java", "C++", "Python", "Go"},
    {"Unit Testing", "Integration Testing", "Playwright", "Selenium", "Cypress"},
]


def _load_ontology() -> dict:
    with open(DATA_DIR / "skill_ontology.json", "r", encoding="utf-8") as f:
        return json.load(f)


def _load_resources() -> dict:
    with open(DATA_DIR / "learning_resources.json", "r", encoding="utf-8") as f:
        return json.load(f)


class OfflineSkillGapAnalyzer:
    """
    100% Offline NLP Pipeline:
    1. Clean & normalize text
    2. RAKE Keyword Extraction (co-occurrence degree / frequency)
    3. Canonicalize synonyms via 524-skill ontology
    4. Compute TF-IDF + Cosine Similarity between user profile & JD
    5. Classify Matched / Partial / Missing with Priority (High/Medium/Low)
    """

    def __init__(self) -> None:
        ontology = _load_ontology()
        self.resources = _load_resources()
        self.skills_list: List[dict] = ontology["skills"]
        self.canonical_map: Dict[str, dict] = {}
        self.alias_to_canonical: Dict[str, str] = {}

        for item in self.skills_list:
            name = item["name"]
            self.canonical_map[name] = item
            self.alias_to_canonical[name.lower()] = name
            for alias in item.get("aliases", []):
                self.alias_to_canonical[alias.lower()] = name

    @staticmethod
    def clean_text(text: str) -> str:
        text = re.sub(r"<[^>]+>", " ", text)
        text = re.sub(r"[\r\n\t]+", " ", text)
        text = re.sub(r"\s+", " ", text)
        return text.strip()

    def normalize_skill(self, raw_skill: str) -> str:
        cleaned = raw_skill.strip().lower()
        return self.alias_to_canonical.get(cleaned, raw_skill.strip())

    def extract_rake_keywords(self, text: str, top_k: int = 18) -> List[Tuple[str, float]]:
        sentences = re.split(r"[.!?,;:\n()\[\]/]+", text.lower())
        phrases: List[List[str]] = []
        for sent in sentences:
            tokens = [t for t in re.findall(r"[a-z0-9\+\#\.\-]+", sent) if t]
            current: List[str] = []
            for tok in tokens:
                if tok in STOPWORDS or len(tok) <= 1:
                    if current:
                        phrases.append(current)
                        current = []
                else:
                    current.append(tok)
            if current:
                phrases.append(current)

        freq: Dict[str, int] = {}
        degree: Dict[str, int] = {}
        for phrase in phrases:
            p_len = len(phrase)
            for w in phrase:
                freq[w] = freq.get(w, 0) + 1
                degree[w] = degree.get(w, 0) + p_len - 1

        word_score = {w: (degree[w] + freq[w]) / freq[w] for w in freq}
        phrase_scores: Dict[str, float] = {}
        for phrase in phrases:
            if 1 <= len(phrase) <= 4:
                key = " ".join(phrase)
                phrase_scores[key] = sum(word_score[w] for w in phrase)

        return sorted(phrase_scores.items(), key=lambda x: x[1], reverse=True)[:top_k]

    def extract_skills_with_freq(self, text: str) -> Dict[str, int]:
        lowered = f" {self.clean_text(text).lower()} "
        found_counts: Dict[str, int] = {}

        # Sort aliases longest-first to catch multi-word skills like "spring boot" before "spring"
        sorted_aliases = sorted(self.alias_to_canonical.keys(), key=len, reverse=True)
        for alias in sorted_aliases:
            escaped = re.escape(alias)
            pattern = rf"(?<![a-z0-9]){escaped}(?![a-z0-9])"
            matches = re.findall(pattern, lowered)
            if matches:
                canonical = self.alias_to_canonical[alias]
                found_counts[canonical] = found_counts.get(canonical, 0) + len(matches)
        return found_counts

    @staticmethod
    def compute_tfidf_cosine(doc_a_tokens: List[str], doc_b_tokens: List[str]) -> float:
        if not doc_a_tokens or not doc_b_tokens:
            return 0.0
        vocab = set(doc_a_tokens) | set(doc_b_tokens)
        docs = [doc_a_tokens, doc_b_tokens]
        n_docs = 2

        def tfidf_vec(tokens: List[str]) -> Dict[str, float]:
            tf: Dict[str, float] = {}
            total = len(tokens)
            for t in tokens:
                tf[t] = tf.get(t, 0) + 1.0
            vec: Dict[str, float] = {}
            for t in vocab:
                if t in tf:
                    df = sum(1 for d in docs if t in d)
                    idf = math.log((n_docs + 1) / (df + 1)) + 1.0
                    vec[t] = (tf[t] / total) * idf
            return vec

        va = tfidf_vec(doc_a_tokens)
        vb = tfidf_vec(doc_b_tokens)
        dot = sum(va.get(k, 0.0) * vb.get(k, 0.0) for k in vocab)
        norm_a = math.sqrt(sum(v * v for v in va.values()))
        norm_b = math.sqrt(sum(v * v for v in vb.values()))
        if norm_a == 0 or norm_b == 0:
            return 0.0
        return round(dot / (norm_a * norm_b), 4)

    def _find_partial_match(self, target_skill: str, user_canonical: Set[str]) -> str | None:
        for group in PARTIAL_SIBLING_GROUPS:
            if target_skill in group:
                overlap = group & user_canonical
                if overlap:
                    return sorted(overlap)[0]
        return None

    def analyze(self, jd_text: str, user_skills: List[str], company_name: str = "", role_title: str = "") -> dict:
        cleaned_jd = self.clean_text(jd_text)
        jd_skill_freq = self.extract_skills_with_freq(cleaned_jd)
        rake_phrases = self.extract_rake_keywords(cleaned_jd, top_k=12)

        user_canonical = {self.normalize_skill(s) for s in user_skills if s.strip()}

        matched = []
        partial = []
        missing = []
        category_stats: Dict[str, Dict[str, int]] = {}

        total_weight = 0.0
        earned_weight = 0.0

        for skill_name, freq in sorted(jd_skill_freq.items(), key=lambda x: x[1], reverse=True):
            meta = self.canonical_map.get(skill_name, {"category": "Core", "weight": 3})
            cat = meta["category"]
            weight = float(meta.get("weight", 3))
            total_weight += weight

            category_stats.setdefault(cat, {"required": 0, "matched": 0})
            category_stats[cat]["required"] += 1

            priority = "High" if (freq >= 2 or weight >= 5) else ("Medium" if weight >= 4 else "Low")

            if skill_name in user_canonical:
                earned_weight += weight
                category_stats[cat]["matched"] += 1
                matched.append({"name": skill_name, "category": cat, "frequency": freq})
            else:
                sibling = self._find_partial_match(skill_name, user_canonical)
                if sibling:
                    earned_weight += weight * 0.55
                    category_stats[cat]["matched"] += 0.5
                    partial.append({
                        "name": skill_name,
                        "category": cat,
                        "matched_via": sibling,
                        "priority": priority,
                    })
                else:
                    missing.append({
                        "name": skill_name,
                        "category": cat,
                        "frequency": freq,
                        "priority": priority,
                    })

        # Blend weighted ontology coverage (75%) + TF-IDF Cosine Similarity (25%)
        jd_tokens = [s.lower() for s in jd_skill_freq.keys()] + [
            t for t in re.findall(r"[a-z0-9\+\#]+", cleaned_jd.lower()) if t not in STOPWORDS
        ]
        user_tokens = [s.lower() for s in user_canonical]
        cosine = self.compute_tfidf_cosine(user_tokens, jd_tokens)

        ontology_score = (earned_weight / total_weight * 100.0) if total_weight > 0 else 50.0
        blended_score = round(min(100.0, max(5.0, ontology_score * 0.8 + (cosine * 100.0) * 0.2)), 1)

        if blended_score >= 80:
            readiness = "Interview Ready"
        elif blended_score >= 60:
            readiness = "Almost There"
        elif blended_score >= 40:
            readiness = "Foundation Building"
        else:
            readiness = "Early Prep Stage"

        # Salary estimate based on role tier & match
        role_lower = f"{company_name} {role_title}".lower()
        if any(k in role_lower for k in ["atlassian", "microsoft", "amazon", "flipkart", "cred", "zeta", "razorpay", "phonepe"]):
            salary_range = "18.0 - 34.0 LPA"
        elif any(k in role_lower for k in ["prime", "sp", "specialist", "oracle", "sap", "cisco", "freshworks", "meesho"]):
            salary_range = "9.5 - 18.0 LPA"
        elif any(k in role_lower for k in ["digital", "dse", "deloitte", "zoho", "genc next", "analyst"]):
            salary_range = "6.5 - 10.5 LPA"
        else:
            salary_range = "4.0 - 7.5 LPA"

        category_breakdown = [
            {
                "category": cat,
                "required": int(vals["required"]),
                "matched": round(vals["matched"], 1),
                "percent": round((vals["matched"] / vals["required"]) * 100) if vals["required"] else 0,
            }
            for cat, vals in category_stats.items()
        ]

        return {
            "match_score": blended_score,
            "cosine_similarity": round(cosine * 100, 1),
            "matched_skills": matched,
            "partial_skills": partial,
            "missing_skills": missing,
            "category_breakdown": category_breakdown,
            "rake_keywords": [{"phrase": p, "score": round(s, 2)} for p, s in rake_phrases],
            "salary_range_lpa": salary_range,
            "readiness_badge": readiness,
        }

    def generate_roadmap(self, target_role: str, missing_skills: List[str], duration_weeks: int = 8) -> List[dict]:
        skills_queue = [self.normalize_skill(s) for s in missing_skills if s.strip()]
        if not skills_queue:
            skills_queue = ["Data Structures", "Algorithms", "SQL", "System Design", "Git"]

        tasks = []
        by_skill = self.resources.get("resources_by_skill", {})
        by_cat = self.resources.get("resources_by_category", {})
        day_counter = 1

        for week in range(1, duration_weeks + 1):
            for day_in_week in range(1, 6):  # 5 structured days + weekend mini project
                skill = skills_queue[(day_counter - 1) % len(skills_queue)]
                meta = self.canonical_map.get(skill, {"category": "CS Fundamentals"})
                cat = meta["category"]
                skill_res = by_skill.get(skill, {})
                cat_res = by_cat.get(cat, by_cat.get("CS Fundamentals", {}))

                is_project_day = day_in_week == 5
                tasks.append({
                    "id": f"task-w{week}-d{day_in_week}",
                    "week": week,
                    "day": day_counter,
                    "skill": skill,
                    "category": cat,
                    "topic": f"Week {week} Mini-Project: {skill} Capstone" if is_project_day else f"{skill}: Core Patterns & Interview Drills",
                    "theory_15m": skill_res.get("theory", f"Review core architecture, tradeoffs, and top 5 interview concepts of {skill} ({cat})."),
                    "video_url": skill_res.get("video", cat_res.get("video", "https://www.youtube.com/watch?v=8hly31xKli0")),
                    "docs_url": skill_res.get("docs", cat_res.get("docs", "https://roadmap.sh")),
                    "practice_task": skill_res.get("task", f"Solve 3 targeted problems or write a clean module demonstrating {skill}."),
                    "mini_project": skill_res.get("mini_project", cat_res.get("mini_project", f"Build a verified mini project showcasing {skill}.")) if is_project_day else "",
                    "is_mini_project": is_project_day,
                    "xp": 120 if is_project_day else 50,
                    "completed": False,
                })
                day_counter += 1
        return tasks


nlp_analyzer = OfflineSkillGapAnalyzer()
