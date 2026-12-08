# NexPath — 3-Member Team Division & Viva Guide

This document divides the **12 tables** and **50 T-SQL queries** equally among 3 group members so each member can present and defend their module confidently during the Presentation (20%) and Viva (30%).

---

## Workload Breakdown (4 + 4 + 4 Tables)

| Member | Module Ownership | Assigned Tables (4 each) | Assigned Queries | Core Viva Topics |
| :--- | :--- | :--- | :--- | :--- |
| **Member 1** | **Student & Academic Profile** | 1. `Departments`<br>2. `Students`<br>3. `Courses`<br>4. `Student_Courses` | **Q01 – Q17** | PK/FK constraints, `UNIQUE` & `CHECK` on CGPA/semester, `ON DELETE CASCADE`, `GROUP BY` + `HAVING`, `NULL` grades for in-progress courses |
| **Member 2** | **Skills & Tech Stack** | 5. `Skills`<br>6. `Student_Skills`<br>7. `Technologies`<br>8. `Student_Technologies` | **Q18 – Q34** | Composite Primary Keys `(student_id, skill_id)`, M:N normalization (why we replaced 43 flat columns from v2 SQLite with 3NF junction tables), Multi-table `INNER`/`LEFT` Joins, `STRING_AGG` |
| **Member 3** | **Careers, Predictions & Gap Roadmap** | 9. `Career_Paths`<br>10. `Career_Skill_Requirements`<br>11. `Predictions`<br>12. `Learning_Resources` | **Q35 – Q50** | Migrating `careers.csv` into SQL, weighted scoring in CTE (`Q44`), Views (`Q39–Q41`), Window functions (`DENSE_RANK`, `ROW_NUMBER`), Stored Procedure (`Q49`), Trigger (`Q50`) |

---

## Key Viva Questions & Quick Answers

1. **Why did you upgrade from `career-path-prediction-system` (v2) to `NexPath` (v3)?**
   - *Answer:* v2 was a C CLI app using 3 denormalized SQLite tables (`SkillProfiles` had 43 flat columns) and a flat `careers.csv` file. In v3 (`NexPath`), we normalized everything to **3NF across 12 tables** in **Microsoft SQL Server 2022**, eliminated CSV dependency, and added **Learning Resources** and **AI summaries**.

2. **How did you achieve Third Normal Form (3NF)?**
   - *Answer:* Every non-key attribute depends only on the primary key. Repeating groups (multiple courses, skills, technologies per student, and skill requirements per career) were moved into M:N junction tables (`Student_Courses`, `Student_Skills`, `Student_Technologies`, `Career_Skill_Requirements`) with composite primary keys.

3. **How does the Skill Gap Analysis work in SQL?**
   - *Answer:* In **Q25** and **`vw_SkillGapReport`**, we join `Predictions` → `Career_Skill_Requirements` → `Skills` and `LEFT JOIN` `Student_Skills`. Using `ISNULL(ss.proficiency_score, 0)`, if a student's score is below `required_score`, the difference is returned as `skill_gap` and matched with `Learning_Resources` (**Q29**, **Q49**).

4. **Why use `BIT is_active` (soft delete) in `Students` instead of hard `DELETE`?**
   - *Answer:* Soft deletion preserves historical `Predictions` and academic audit records while preventing inactive students from logging in or generating new predictions (enforced by Trigger **Q50**: `trg_ValidateActiveStudentPrediction`).
