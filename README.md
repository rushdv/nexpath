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
└── web/                        # Phase 3 (Upcoming): Next.js + TypeScript + shadcn/ui
```

---

## Database Architecture (12 Normalized Tables)

1. **Module 1 — Student & Academic Profile:** `Departments`, `Students`, `Courses`, `Student_Courses`
2. **Module 2 — Skills & Tech Stack:** `Skills`, `Student_Skills`, `Technologies`, `Student_Technologies`
3. **Module 3 — Careers, Predictions & Gap Roadmap:** `Career_Paths`, `Career_Skill_Requirements`, `Predictions`, `Learning_Resources`

---

## Quick Start (Database — SSMS 2022)

1. Open **SQL Server Management Studio (SSMS)** and connect to your SQL Server 2022 instance.
2. Execute [`database/01_schema.sql`](database/01_schema.sql) to create `NexPathDB` and all 12 tables.
3. Execute [`database/02_seed_data.sql`](database/02_seed_data.sql) to populate realistic sample records.
4. Execute [`database/03_queries.sql`](database/03_queries.sql) to run all 50 analytical queries, views, CTEs, stored procedure, and trigger.
