# NexPath v3.0 — Phase 3 Web Application Roadmap

This document outlines the architecture, database mapping, API surface, and milestone status for **NexPath** — evolving the 12-table 3NF Microsoft SQL Server 2022 database (`NexPathDB`) into the **Phase 3 Next.js web application** under `web/`.

---

## 1. Tech Stack

- **Framework:** Next.js 16 (App Router) + React 19 + TypeScript
- **Styling & Components:** Tailwind CSS v4 + shadcn/ui-style primitives (`Button`, `Card`, `Badge`, `Dialog`, `Tabs`, `Slider`, `Table`, etc.)
- **Charts & Visualization:** Recharts (skill vs benchmark bar charts, department analytics, prediction confidence bands)
- **Database & Validation:** `mssql` (parameterized T-SQL against MS SQL Server 2022) + `zod` schema validation
- **Authentication:** HMAC-SHA256 signed HTTP-only cookie sessions supporting seeded SHA-256 credentials and salted `scrypt` hashes for new signups
- **AI Summary Engine:** Optional Gemini API integration (`GEMINI_API_KEY`) with a deterministic skill-gap summary fallback (`NVARCHAR(500)`)

---

## 2. Dual-Mode Database Strategy

| Mode | Trigger | Behavior |
| :--- | :--- | :--- |
| **Live MS SQL Server** | `DB_PASSWORD` configured and SQL Server reachable on `DB_SERVER:DB_PORT` | Runs parameterized T-SQL directly against `NexPathDB` (including `Q44` weighted match CTE, views, `sp_GetStudentCareerGap` logic, and `trg_ValidateActiveStudentPrediction`) |
| **Demo Mode (Fallback)** | `DB_MODE=demo` or SQL Server offline | Uses an in-memory mirror of all 12 seeded tables from `database/02_seed_data.sql` with matching constraint checks and soft-delete enforcement |

---

## 3. Three-Module Database Mapping

1. **Module 1 — Student & Academic Profile** (`Departments`, `Students`, `Courses`, `Student_Courses`)
   - Student registration, academic profile editing, completed credits, `In Progress` (`grade = NULL`) courses, and soft-delete `is_active` controls.
2. **Module 2 — Skills & Tech Stack** (`Skills`, `Student_Skills`, `Technologies`, `Student_Technologies`)
   - Interactive `1.0–10.0` proficiency sliders with auto-derived levels (`Beginner` / `Intermediate` / `Advanced`) and technology experience tracking.
3. **Module 3 — Careers, Predictions & Gap Roadmap** (`Career_Paths`, `Career_Skill_Requirements`, `Predictions`, `Learning_Resources`)
   - Live `Q44` weighted career match scoring, persisted predictions with AI summaries, skill gap breakdowns (`Q25`), and curated resource roadmaps (`Q29` / `Q49`).

---

## 4. Pages & API Routes

| Area | Pages | API Endpoints |
| :--- | :--- | :--- |
| **Public & Auth** | `/`, `/login`, `/register`, `/careers` | `/api/health`, `/api/catalog`, `/api/careers`, `/api/auth/{login,register,logout,me}` |
| **Student Workspace** | `/dashboard`, `/profile`, `/predict`, `/roadmap`, `/report` | `/api/student/{dashboard,profile,courses,skills,technologies}`, `/api/predictions`, `/api/roadmap` |
| **Admin Workspace** | `/admin`, `/admin/students`, `/admin/catalog` | `/api/admin/{analytics,students,careers,skills,technologies,courses,resources}` |

---

## 5. Milestones

- [x] **M1 — Infrastructure & Environment:** Docker Compose setup for MS SQL Server 2022 (`docker-compose.yml`), environment template (`.env.example`), and ignore rules *(merged via PR #1)*.
- [x] **M2 — Scaffold & Design System:** Next.js 16 + TypeScript + Tailwind v4 setup and reusable UI primitives (`web/src/components/ui/`) *(merged via PR #1)*.
- [x] **M3 — Database Layer & Auth:** `mssql` singleton pool, 12-table seeded demo store, repository abstraction, `init-db.mjs` bootstrap script, and signed session auth *(merged via PR #1)*.
- [x] **M4 — API Route Handlers:** Full `zod`-validated App Router REST endpoints for auth, student workflows, predictions, roadmaps, and admin CRUD *(merged via PR #1)*.
- [x] **M5 — Student & Public UI:** Landing, auth, dashboard, skill/course/tech editor, live predictor, gap roadmap, career explorer, and print-ready career report *(merged via PR #1)*.
- [x] **M6 — Admin Analytics & CRUD UI:** Department analytics (`vw_DepartmentCareerStats`), 12-table row audit, soft-delete toggle (`Q48`/`Q50`), and catalog management *(merged via PR #1)*.
- [ ] **M7 — Verification & Release:** Live SQL Server 2022 QA via `npm run db:init`, browser UI/UX polish, optional SQL Playground & Gemini AI enhancements, and production deployment.
