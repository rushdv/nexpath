# NexPath — An AI-Inspired Career Path Prediction System (v3.0)    

**NexPath** is a modern, database-first Career Path Prediction & Skill Gap Analytics platform built on a **12-table Third Normal Form (3NF) Microsoft SQL Server 2022** architecture and a **TypeScript / Next.js + shadcn/ui** web stack *(Phase 3)*.

> **Project Lineage:** Successor & Web Evolution of [career-path-prediction-system](https://github.com/rushdv/career-path-prediction-system) *(v1.0 – v2.0 C99 CLI with embedded SQLite3 & `careers.csv`)*.  
> In **v3.0 (NexPath)**, the flat 3-table SQLite + CSV design is re-architected into a fully normalized 12-table MS SQL Server 2022 relational database with live SQL gap analysis, curated learning roadmaps, and an upcoming modern web interface.

---

## Repository Structure    

```text
nexpath/
├── database/                   # Phase 1: MS SQL Server 2022 (T-SQL)
│   ├── 01_schema.sql           # NexPathDB creation + 12 3NF tables + indexes
│   ├── 02_seed_data.sql        # 10–45 realistic rows per table
│   ├── 03_queries.sql          # 50 comprehensive T-SQL queries (Q01–Q50)
│   └── README.md               # SSMS setup & execution instructions
├── docs/                       # Phase 2: Diagrams & Academic Report Assets
│   ├── er_diagram.md           # Mermaid ER Diagram & cardinality table
│   ├── schema_diagram.dbml     # DBML source for dbdiagram.io Schema Diagram
│   └── team_division.md        # 3-member workload split & viva guide
├── docker-compose.yml          # Optional MS SQL Server 2022 Docker container
└── web/                        # Phase 3: Next.js + TypeScript + shadcn/ui + mssql
```

---

## Database Architecture (12 Normalized Tables)

1. **Module 1 — Student & Academic Profile:** `Departments`, `Students`, `Courses`, `Student_Courses`
2. **Module 2 — Skills & Tech Stack:** `Skills`, `Student_Skills`, `Technologies`, `Student_Technologies`
3. **Module 3 — Careers, Predictions & Gap Roadmap:** `Career_Paths`, `Career_Skill_Requirements`, `Predictions`, `Learning_Resources`

---

## Quick Start (Web Application — `web/`)

### Option A: Instant Demo Mode (No SQL Server setup required)

```bash
cd web
npm install
npm run dev
```

Open `http://localhost:3000`. When `DB_PASSWORD` is unset (or `DB_MODE=demo`), NexPath automatically runs against an in-memory mirror of all **12 seeded tables** from `database/02_seed_data.sql` with full constraint enforcement.

### Option B: Live Microsoft SQL Server 2022

1. Start SQL Server (or run `docker compose up -d` from the repository root).
2. Copy `.env.example` to `web/.env.local` and set `DB_PASSWORD`, `DB_SERVER`, and `DB_MODE=auto`.
3. Initialize `NexPathDB` (creates all 12 tables, seed rows, views, stored procedure, and trigger):
   ```bash
   cd web
   npm run db:init
   npm run dev
   ```

### Seeded Demo Credentials

| Role | Email | Password | Notes |
| :--- | :--- | :--- | :--- |
| **Student** | `shihab@nexpath.edu.bd` | `password123` | Full-Stack profile (`NUB-2024-001`) |
| **Student** | `sajib@nexpath.edu.bd` | `password123` | AI / ML track (`NUB-2024-002`) |
| **Student** | `mehedi@nexpath.edu.bd` | `password123` | Active student with no predictions yet (Q26) |
| **Student (Inactive)** | `nabil@nexpath.edu.bd` | `password123` | Soft-deleted account test (blocked with `403`) |
| **Admin** | `kamal.admin@nexpath.edu.bd` | `admin` | Full analytics, student soft-delete, catalog CRUD |

---

## Quick Start (Database — SSMS 2022)

1. Open **SQL Server Management Studio (SSMS)** and connect to your SQL Server 2022 instance.
2. Execute [`database/01_schema.sql`](database/01_schema.sql) to create `NexPathDB` and all 12 tables.
3. Execute [`database/02_seed_data.sql`](database/02_seed_data.sql) to populate realistic sample records.
4. Execute [`database/03_queries.sql`](database/03_queries.sql) to run all 50 analytical queries, views, CTEs, stored procedure, and trigger.
