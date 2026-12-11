# NexPath Database (`NexPathDB`) — Setup & Execution Guide

Target DBMS: **Microsoft SQL Server 2022 (T-SQL)** using **SQL Server Management Studio (SSMS)**.

## Quick Single-File Execution

For one-click evaluation or grading in **SSMS 2022**, open **`NexPathDB_Complete.sql`** and press **`F5` (Execute)**. It combines `01_schema.sql`, `02_seed_data.sql` (plus the 12-table row-count check), and `03_queries.sql` (`Q01`–`Q50`) into a single safely re-runnable script with proper `GO` batch separators.

## Execution Order (Modular Scripts)

Run the SQL scripts in **SSMS** in the exact order below:

1. **`01_schema.sql`** — Creates the `NexPathDB` database, all **12 normalized (3NF) tables**, primary/foreign keys, `CHECK` constraints, and non-clustered indexes. *(Safely re-runnable: drops existing tables in reverse FK order before recreating them.)*
2. **`02_seed_data.sql`** — Populates all 12 tables with **10 to 45 realistic rows per table** in strict parent-before-child order.
3. **`03_queries.sql`** — Runs **50 numbered T-SQL queries (`Q01`–`Q50`)** covering:
   - **Part A (`Q01`–`Q10`):** `SELECT`, `WHERE`, `BETWEEN`, `LIKE`, `IN`, `DISTINCT`, `TOP N`, `IS NULL / IS NOT NULL`
   - **Part B (`Q11`–`Q18`):** Aggregate functions (`COUNT`, `AVG`, `MIN`, `MAX`, `SUM`), `GROUP BY`, `HAVING`
   - **Part C (`Q19`–`Q30`):** `INNER JOIN`, `LEFT JOIN`, `RIGHT JOIN`, multi-table joins (including live Skill Gap Analysis & `STRING_AGG`)
   - **Part D (`Q31`–`Q38`):** Scalar & correlated subqueries, `IN`, `NOT IN`, `EXISTS`, `NOT EXISTS`, `UNION`, `INTERSECT`, `EXCEPT`
   - **Part E (`Q39`–`Q44`):** Views (`vw_StudentDashboard`, `vw_SkillGapReport`, `vw_DepartmentCareerStats`), CTEs, and Window Functions (`DENSE_RANK`, `ROW_NUMBER`)
   - **Part F (`Q45`–`Q50`):** `CASE` analytics, transaction-safe `UPDATE` demos, Stored Procedure (`sp_GetStudentCareerGap`), and Trigger (`trg_ValidateActiveStudentPrediction`)

## Quick Verification in SSMS

After executing `01_schema.sql` and `02_seed_data.sql`, run this quick row-count check:

```sql
USE NexPathDB;
SELECT 'Departments' AS TableName, COUNT(*) AS TotalRows FROM dbo.Departments
UNION ALL SELECT 'Students', COUNT(*) FROM dbo.Students
UNION ALL SELECT 'Courses', COUNT(*) FROM dbo.Courses
UNION ALL SELECT 'Student_Courses', COUNT(*) FROM dbo.Student_Courses
UNION ALL SELECT 'Skills', COUNT(*) FROM dbo.Skills
UNION ALL SELECT 'Student_Skills', COUNT(*) FROM dbo.Student_Skills
UNION ALL SELECT 'Technologies', COUNT(*) FROM dbo.Technologies
UNION ALL SELECT 'Student_Technologies', COUNT(*) FROM dbo.Student_Technologies
UNION ALL SELECT 'Career_Paths', COUNT(*) FROM dbo.Career_Paths
UNION ALL SELECT 'Career_Skill_Requirements', COUNT(*) FROM dbo.Career_Skill_Requirements
UNION ALL SELECT 'Predictions', COUNT(*) FROM dbo.Predictions
UNION ALL SELECT 'Learning_Resources', COUNT(*) FROM dbo.Learning_Resources;
```
