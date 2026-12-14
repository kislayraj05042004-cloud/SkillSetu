# SkillSetu — Skill-Gap & Campus Placement Preparation Platform

**Turn your syllabus into Day-1 placement offers.**  
A full-stack, production-ready career readiness and campus placement platform engineered for Indian college students (**B.Tech, BCA, MCA, B.Sc**) and **Training & Placement (T&P) Cells**.

![React](https://img.shields.io/badge/React-19-0B211A?style=flat-square&logo=react&logoColor=D6FF3F)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-0B211A?style=flat-square&logo=typescript&logoColor=D6FF3F)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115-0B211A?style=flat-square&logo=fastapi&logoColor=D6FF3F)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-0B211A?style=flat-square&logo=postgresql&logoColor=D6FF3F)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-0B211A?style=flat-square&logo=tailwindcss&logoColor=D6FF3F)
![Docker](https://img.shields.io/badge/Docker-Compose-0B211A?style=flat-square&logo=docker&logoColor=D6FF3F)

---

## Key Features

### 1. Offline NLP Skill-Gap Analyzer
- **100% Local NLP Pipeline** (no external LLM dependency): Text cleaning → skill extraction → alias normalization (`JS` → `JavaScript`, `k8s` → `Kubernetes`, `React.js` → `React`) → **TF-IDF + Cosine Similarity + RAKE Keyword Extraction** against a **500+ skill ontology**.
- **Multiple Input Modes**: Paste any JD, upload a JD PDF, or select from **32+ real Indian job descriptions** (TCS NQT, Infosys SP/DSE, Wipro Elite, Accenture, Flipkart SDE-1, Razorpay, Zeta, Swiggy, Zomato, CRED, Amazon, Microsoft IDC).
- **Rich Visual Diagnostics**: Animated match score ring, skill coverage donut chart, category breakdown bars, priority gap tags (`High` / `Medium` / `Low`), estimated CTC range (LPA), analysis history, and **side-by-side 2-JD comparison**.

### 2. Personalized Learning Roadmap Generator
- Auto-generates **4, 8, or 12-week** vertical timelines tailored to your missing skills and target placement date.
- Each module includes **15-minute theory notes**, real YouTube lessons, official docs links, practice tasks, and end-of-week mini projects.
- **Drag-and-drop reordering**, completion tracking, **XP & Level system (Levels 1–10)**, daily study streaks, study reminder settings, and **PDF Roadmap Export**.

### 3. Proctored Coding & CS Assessment Engine
- **Question Bank**: 55+ MCQs (DSA, DBMS, OS, OOP, CN, Aptitude) + **20 coding problems**.
- **Modes**: `Practice`, `Timed Mock (60 min)`, and `Company Specific` (TCS, Accenture, Flipkart, Amazon, Infosys patterns).
- **Multi-Language Sandbox**: Switch between **Python, Java, and C++** and run against 3 test cases.
- **Anti-Cheat Proctoring**: Tab-switch detection counter, countdown timer lock, fullscreen mode, batch ranking, topic-wise breakdown, and **verified PDF certificate generation**.

### 4. Interview & Aptitude Prep Studio
- **210+ HR, Technical, System Design & Behavioral Q&As** searchable and filterable by company.
- **Mock Interview Simulator**: Random prompts, structured answer editor, 1–5 self-rating, model answer reveal, and XP rewards.
- **Placement Readiness Checklist**: Track Resume ATS, LinkedIn, GitHub, 2 deployed projects, and mock completion.
- **Timed Aptitude Drills**: Quantitative, Logical, and Verbal tests with instant scoring and explanations.

### 5. Training & Placement (T&P) Cell Console
- Role-protected analytics dashboard (`PLACEMENT_OFFICER` / `ADMIN`) with total enrolled students, average JD match %, placement-ready %, and college-wide skill-gap breakdown.
- **CSV Bulk Student Upload** (with sample CSV template), **Campus Drive JD Publishing**, **Custom Assessment Builder**, and **CSV Readiness Report Export**.

### 6. Production Auth & Profile Management
- Email/password register & login, email verification flow, and 15-minute forgot/reset password tokens.
- Profile photo upload (`.jpg`), Resume PDF upload with **auto skill extraction**, academic details, password change, and account deactivation.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite, TypeScript, Tailwind CSS v4, Zustand, Framer Motion (`motion/react`), GSAP, Lucide Icons, jsPDF, Canvas Confetti |
| **Design System** | *Indian Campus at Golden Hour* Neo-Brutalist UI (`#FFF6E9` Warm Sand, `#0B211A` Deep Forest, `#D6FF3F` Electric Lime, `#FF7A29` Sunset Orange, `#7C5CFF` Chart Violet; **Clash Display** + **Sora** + **JetBrains Mono**) |
| **Production Backend** | Python FastAPI, SQLAlchemy 2.0 (Async), Alembic Migrations, PostgreSQL 16, SlowAPI, PyPDF, Python-Magic, Bleach |
| **Preview Runtime** | Node.js + Express (`server.ts`) with Vite middleware mirroring `/api/v1/*` contracts |
| **Auth & Security** | JWT Access Tokens (15 min, in-memory) + Refresh Tokens (7 days, `HttpOnly` `Secure` `SameSite` cookie), Bcrypt cost-12, RBAC, CSRF origin verification, file magic-byte & 2 MB upload limits |

---

## Project Structure

```text
├── backend/                     # Production Python FastAPI + PostgreSQL + Alembic backend
│   ├── alembic/                 # Database migrations
│   ├── app/
│   │   ├── api/                 # Auth, Profile, Skills, Roadmap, Assessments, Interviews, Admin routes
│   │   ├── core/                # Config, JWT security, RBAC dependencies
│   │   ├── data/                # 500+ skill ontology, 32 JDs, 75+ questions, 210+ interview Q&As
│   │   ├── models/              # SQLAlchemy ORM models
│   │   └── services/nlp/        # Offline TF-IDF + Cosine Similarity + RAKE analyzer
│   ├── Dockerfile
│   └── requirements.txt
├── server/                      # Node/Express offline NLP mirror & store for single-command dev
├── server.ts                    # Express + Vite unified server (port 3000)
├── src/
│   ├── components/
│   │   ├── charts/              # Animated ProgressRing, SkillDistributionDonut, CategoryBarChart
│   │   ├── hero/                # HeroDashboardCard (Live Placement Dashboard mockup)
│   │   ├── layout/              # Responsive SidebarLayout
│   │   └── ui/                  # Neo-Brutalist primitives, ErrorBoundary, Skeletons
│   ├── pages/                   # Landing, Auth, Bento Dashboard, Analyzer, Roadmap, Assessment, Interview, Profile, Admin
│   ├── services/api.ts          # Typed API client with silent refresh & in-memory token
│   ├── store/useAppStore.ts     # Zustand global state
│   └── utils/pdfExport.ts       # Client-side PDF generation (Roadmap & Certificates)
├── docker-compose.yml           # Postgres 16 + FastAPI + Nginx/Frontend stack
├── Dockerfile.frontend
├── nginx.conf
└── .env.example
```

---

## Getting Started

### Option 1: Single-Command Local Development (Node + Vite)

**Prerequisites:** Node.js `>= 20` and npm.

1. Clone the repository and install dependencies:
   ```bash
   git clone https://github.com/<your-username>/skillsetu.git
   cd skillsetu
   npm install
   ```
2. Copy the environment template:
   ```bash
   cp .env.example .env
   ```
3. Start the unified dev server on **port 3000**:
   ```bash
   npm run dev
   ```
4. Open `http://localhost:3000` in your browser.

#### Instant Demo Credentials
- **Student Demo**: `kislay@nit.edu.in` / `Student@2026`
- **Placement Officer Demo**: `tpo@nit.edu.in` / `Officer@2026`

---

### Option 2: Full Production Stack via Docker Compose (FastAPI + PostgreSQL 16 + Nginx)

1. Copy `.env.example` to `.env` and set strong random 64-character hex strings for `SECRET_KEY`, `REFRESH_SECRET_KEY`, and `POSTGRES_PASSWORD`.
2. Build and launch all services:
   ```bash
   docker compose up --build -d
   ```
3. Alembic migrations run automatically on backend startup.
   - **Frontend**: `http://localhost`
   - **Backend API & Docs**: `http://localhost:8000/docs`
   - **Healthcheck**: `http://localhost:8000/health`

---

## Production Deployment (Vercel + Render / Railway)

### 1. Backend & PostgreSQL (Render or Railway)
1. Provision a managed **PostgreSQL 16** database.
2. Create a Web Service pointing to `/backend` (Docker using `backend/Dockerfile`, or Python 3.12):
   ```bash
   alembic upgrade head && gunicorn app.main:app -k uvicorn.workers.UvicornWorker -w 4 -b 0.0.0.0:$PORT
   ```
3. Configure environment variables:
   - `APP_ENV=production`
   - `DATABASE_URL=postgresql+asyncpg://...`
   - `SYNC_DATABASE_URL=postgresql://...`
   - `SECRET_KEY=<64-char-hex>`
   - `REFRESH_SECRET_KEY=<64-char-hex>`
   - `ALLOWED_ORIGINS=https://your-frontend.vercel.app`

### 2. Frontend (Vercel)
1. Import the repository root on Vercel (`npm run build`, output directory `dist`).
2. Add environment variable:
   - `VITE_API_URL=https://your-backend.onrender.com`
3. Deploy — `HttpOnly` refresh cookies and CORS headers are pre-configured for cross-origin production requests.

---

## Verification & Scripts

```bash
npm run lint     # TypeScript type-check (tsc --noEmit)
npm run build    # Production Vite bundle into dist/
npm start        # Run production Express server (NODE_ENV=production tsx server.ts)
```

---

## License

This project is licensed under the **Apache-2.0** License.
