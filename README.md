# SkillSetu — Skill-Gap & Campus Placement Preparation Platform

Production-grade web platform built for Indian college students (B.Tech, BCA, MCA, B.Sc) and Training & Placement Cells.

## Architecture

- **Frontend (`/src`)**: React 19 + Vite + TypeScript + Tailwind CSS + Zustand (in-memory access token) + jsPDF
- **Production Backend (`/backend`)**: Python FastAPI + SQLAlchemy 2.0 (async) + Alembic + PostgreSQL 16 + SlowAPI + Bcrypt (cost 12)
- **Live Preview Server (`/server.ts`)**: Express + Vite middleware mirroring `/api/v1/*` contracts for single-command local runs
- **Offline NLP Engine (`/backend/app/services/nlp/analyzer.py`)**: TF-IDF + Cosine Similarity + RAKE Keyword Extraction + 524-Skill Ontology JSON

## Local Quickstart (Docker Compose)

1. Copy `.env.example` to `.env` and set strong random 64-char `SECRET_KEY`, `REFRESH_SECRET_KEY`, and `POSTGRES_PASSWORD`.
2. Start the full stack:
   ```bash
   docker compose up --build -d
   ```
3. Alembic migrations run automatically on backend startup. Access the app at `http://localhost` and API healthcheck at `http://localhost:8000/health`.

## Deployment: Vercel (Frontend) + Render / Railway (FastAPI + PostgreSQL)

### 1. Database & Backend (Render or Railway)
- Provision a managed **PostgreSQL 16** database.
- Create a Web Service pointing to `/backend`:
  - **Environment**: Docker (`backend/Dockerfile`) or Python 3.12
  - **Start Command**: `alembic upgrade head && gunicorn app.main:app -k uvicorn.workers.UvicornWorker -w 4 -b 0.0.0.0:$PORT`
  - **Env Vars**: `DATABASE_URL`, `SYNC_DATABASE_URL`, `SECRET_KEY`, `REFRESH_SECRET_KEY`, `ALLOWED_ORIGINS=https://your-app.vercel.app`, `APP_ENV=production`

### 2. Frontend (Vercel)
- Import the repository root on Vercel (`npm run build`, output `dist`).
- Set `VITE_API_URL=https://your-backend.onrender.com` in Vercel Environment Variables.
- Redeploy so HttpOnly refresh cookies work seamlessly across your whitelisted origin.
