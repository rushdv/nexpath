-- ============================================================================
-- NexPath — An AI-Inspired Career Path Prediction System (v3.0)
-- File: database/03_queries.sql
-- Target DBMS: Microsoft SQL Server 2022 (T-SQL / SSMS)
-- Description: 50 comprehensive DBMS queries (Q01 - Q50) covering Chapters 2-10:
--   Part A (Q01-Q10): Basic SELECT, Filtering, Sorting & NULL Handling
--   Part B (Q11-Q18): Aggregate Functions, GROUP BY & HAVING
--   Part C (Q19-Q30): INNER, LEFT, RIGHT & Multi-Table Joins
--   Part D (Q31-Q38): Subqueries (Scalar, Correlated, EXISTS) & Set Operations
--   Part E (Q39-Q44): Views, CTEs & Window Functions (RANK / ROW_NUMBER)
--   Part F (Q45-Q50): CASE Analytics, Safe DML, Stored Procedure & Trigger
-- ============================================================================

USE NexPathDB;
GO

-- ============================================================================
-- PART A: Basic Queries, Filtering & Sorting (Q01 - Q10)
-- ============================================================================

-- Q01: List all active students with their code, name, CGPA, and semester
SELECT student_id, student_code, full_name, cgpa, semester
FROM dbo.Students
WHERE role = 'student' AND is_active = 1;
GO

-- Q02: Find students with CGPA >= 3.75 sorted from highest to lowest CGPA
SELECT student_code, full_name, cgpa, semester
FROM dbo.Students
WHERE role = 'student' AND cgpa >= 3.75
ORDER BY cgpa DESC, full_name ASC;
GO

-- Q03: Retrieve students whose CGPA falls between 3.20 and 3.80
SELECT student_code, full_name, cgpa
FROM dbo.Students
WHERE role = 'student' AND cgpa BETWEEN 3.20 AND 3.80
ORDER BY cgpa DESC;
GO

-- Q04: Search students whose full name starts with 'S' or contains 'Hasan'
SELECT student_code, full_name, email
FROM dbo.Students
WHERE full_name LIKE 'S%' OR full_name LIKE '%Hasan%';
GO

-- Q05: List distinct career domains available in Career_Paths
SELECT DISTINCT domain
FROM dbo.Career_Paths
ORDER BY domain ASC;
GO

-- Q06: Show the top 5 highest-paying career paths in USD
SELECT TOP 5 career_name, domain, avg_salary_usd, demand_level
FROM dbo.Career_Paths
ORDER BY avg_salary_usd DESC;
GO

-- Q07: Find career paths with 'Very High' demand in AI or Cybersecurity domains
SELECT career_name, domain, avg_salary_usd
FROM dbo.Career_Paths
WHERE demand_level = 'Very High'
  AND domain IN ('AI & Data Science', 'Cybersecurity');
GO

-- Q08: List all student course enrollments currently 'In Progress' (grade IS NULL)
SELECT student_id, course_id, status, grade
FROM dbo.Student_Courses
WHERE grade IS NULL AND status = 'In Progress';
GO

-- Q09: List all completed course enrollments where a grade has been recorded (IS NOT NULL)
SELECT student_id, course_id, grade, completed_semester
FROM dbo.Student_Courses
WHERE grade IS NOT NULL
ORDER BY completed_semester ASC;
GO

-- Q10: Find all Technologies classified as 'Language' or 'Database'
SELECT tech_id, tech_name, tech_type
FROM dbo.Technologies
WHERE tech_type IN ('Language', 'Database')
ORDER BY tech_type, tech_name;
GO

-- ============================================================================
-- PART B: Aggregate Functions, GROUP BY & HAVING (Q11 - Q18)
-- ============================================================================

-- Q11: Calculate total active students, average CGPA, minimum CGPA, and maximum CGPA
SELECT
    COUNT(*)  AS total_active_students,
    CAST(AVG(cgpa) AS DECIMAL(4,2)) AS avg_cgpa,
    MIN(cgpa) AS min_cgpa,
    MAX(cgpa) AS max_cgpa
FROM dbo.Students
WHERE role = 'student' AND is_active = 1;
GO

-- Q12: Count students and compute average CGPA per department
SELECT
    d.dept_code,
    d.dept_name,
    COUNT(s.student_id) AS student_count,
    CAST(AVG(s.cgpa) AS DECIMAL(4,2)) AS avg_cgpa
FROM dbo.Departments d
LEFT JOIN dbo.Students s ON d.dept_id = s.dept_id AND s.role = 'student'
GROUP BY d.dept_code, d.dept_name
ORDER BY student_count DESC, avg_cgpa DESC;
GO

-- Q13: Show departments that have at least 2 enrolled students (HAVING)
SELECT
    d.dept_code,
    d.dept_name,
    COUNT(s.student_id) AS total_students
FROM dbo.Departments d
INNER JOIN dbo.Students s ON d.dept_id = s.dept_id
WHERE s.role = 'student'
GROUP BY d.dept_code, d.dept_name
HAVING COUNT(s.student_id) >= 2;
GO

-- Q14: Compute average proficiency score and assessed student count for each skill
SELECT
    sk.skill_name,
    sk.category,
    COUNT(ss.student_id) AS assessed_students,
    CAST(AVG(ss.proficiency_score) AS DECIMAL(4,2)) AS avg_score,
    MAX(ss.proficiency_score) AS highest_score
FROM dbo.Skills sk
LEFT JOIN dbo.Student_Skills ss ON sk.skill_id = ss.skill_id
GROUP BY sk.skill_name, sk.category
ORDER BY avg_score DESC;
GO

-- Q15: Group Career_Paths by domain to find count, average salary, and max salary
SELECT
    domain,
    COUNT(*) AS total_careers,
    AVG(avg_salary_usd) AS avg_domain_salary,
    MAX(avg_salary_usd) AS max_domain_salary
FROM dbo.Career_Paths
GROUP BY domain
ORDER BY avg_domain_salary DESC;
GO

-- Q16: Count how many times each career has been predicted and its average match score
SELECT
    cp.career_name,
    COUNT(p.prediction_id) AS prediction_count,
    CAST(AVG(p.match_score) AS DECIMAL(5,2)) AS avg_match_score
FROM dbo.Career_Paths cp
INNER JOIN dbo.Predictions p ON cp.career_id = p.career_id
GROUP BY cp.career_name
ORDER BY prediction_count DESC, avg_match_score DESC;
GO

-- Q17: Find technologies adopted by 3 or more students along with average years used
SELECT
    t.tech_name,
    t.tech_type,
    COUNT(st.student_id) AS learner_count,
    CAST(AVG(st.years_used) AS DECIMAL(3,1)) AS avg_years_used
FROM dbo.Technologies t
INNER JOIN dbo.Student_Technologies st ON t.tech_id = st.tech_id
GROUP BY t.tech_name, t.tech_type
HAVING COUNT(st.student_id) >= 3
ORDER BY learner_count DESC;
GO

-- Q18: Count total credit hours completed per student (for students with >= 9 credits)
SELECT
    s.student_code,
    s.full_name,
    SUM(c.credit_hours) AS completed_credits
FROM dbo.Students s
INNER JOIN dbo.Student_Courses sc ON s.student_id = sc.student_id
INNER JOIN dbo.Courses c ON sc.course_id = c.course_id
WHERE sc.status = 'Completed'
GROUP BY s.student_code, s.full_name
HAVING SUM(c.credit_hours) >= 9
ORDER BY completed_credits DESC;
GO

-- ============================================================================
-- PART C: Joins (INNER, LEFT, RIGHT & Multi-Table Joins) (Q19 - Q30)
-- ============================================================================

-- Q19: INNER JOIN — Display active students alongside their department and faculty
SELECT
    s.student_code,
    s.full_name,
    s.cgpa,
    s.semester,
    d.dept_code,
    d.faculty_name
FROM dbo.Students s
INNER JOIN dbo.Departments d ON s.dept_id = d.dept_id
WHERE s.role = 'student' AND s.is_active = 1
ORDER BY s.student_code;
GO

-- Q20: 3-Table JOIN — Complete academic course transcript for all students
SELECT
    s.student_code,
    s.full_name,
    c.course_code,
    c.course_name,
    sc.status,
    ISNULL(sc.grade, 'Pending') AS grade
FROM dbo.Students s
INNER JOIN dbo.Student_Courses sc ON s.student_id = sc.student_id
INNER JOIN dbo.Courses c ON sc.course_id = c.course_id
ORDER BY s.student_code, c.course_code;
GO

-- Q21: 3-Table JOIN — Detailed skill matrix showing student scores and levels
SELECT
    s.student_code,
    s.full_name,
    sk.skill_name,
    ss.proficiency_score,
    ss.skill_level
FROM dbo.Students s
INNER JOIN dbo.Student_Skills ss ON s.student_id = ss.student_id
INNER JOIN dbo.Skills sk ON ss.skill_id = sk.skill_id
ORDER BY s.student_code, ss.proficiency_score DESC;
GO

-- Q22: 3-Table JOIN — Tech stack inventory per student
SELECT
    s.full_name,
    t.tech_name,
    t.tech_type,
    st.experience_level,
    st.years_used
FROM dbo.Students s
INNER JOIN dbo.Student_Technologies st ON s.student_id = st.student_id
INNER JOIN dbo.Technologies t ON st.tech_id = t.tech_id
ORDER BY s.full_name, st.years_used DESC;
GO

-- Q23: 3-Table JOIN — Required skill benchmarks and weights for every career path
SELECT
    cp.career_name,
    cp.domain,
    sk.skill_name,
    csr.required_score,
    csr.weight
FROM dbo.Career_Paths cp
INNER JOIN dbo.Career_Skill_Requirements csr ON cp.career_id = csr.career_id
INNER JOIN dbo.Skills sk ON csr.skill_id = sk.skill_id
ORDER BY cp.career_name, csr.weight DESC;
GO

-- Q24: 4-Table JOIN — Student prediction history with department and target salary
SELECT
    s.student_code,
    s.full_name,
    d.dept_code,
    cp.career_name,
    cp.avg_salary_usd,
    p.match_score,
    p.predicted_at
FROM dbo.Predictions p
INNER JOIN dbo.Students s ON p.student_id = s.student_id
INNER JOIN dbo.Departments d ON s.dept_id = d.dept_id
INNER JOIN dbo.Career_Paths cp ON p.career_id = cp.career_id
ORDER BY p.match_score DESC;
GO

-- Q25: 5-Table JOIN (Core NexPath Feature) — Real-Time Skill Gap Analysis
-- Compares a student's current skill score against their predicted career's benchmark
SELECT
    s.student_code,
    s.full_name,
    cp.career_name AS target_career,
    sk.skill_name,
    ISNULL(ss.proficiency_score, 0.00) AS current_score,
    csr.required_score,
    CASE
        WHEN ISNULL(ss.proficiency_score, 0.00) >= csr.required_score THEN 0.00
        ELSE csr.required_score - ISNULL(ss.proficiency_score, 0.00)
    END AS skill_gap,
    CASE
        WHEN ISNULL(ss.proficiency_score, 0.00) >= csr.required_score THEN 'Requirement Met'
        ELSE 'Gap Detected'
    END AS gap_status
FROM dbo.Predictions p
INNER JOIN dbo.Students s ON p.student_id = s.student_id
INNER JOIN dbo.Career_Paths cp ON p.career_id = cp.career_id
INNER JOIN dbo.Career_Skill_Requirements csr ON cp.career_id = csr.career_id
INNER JOIN dbo.Skills sk ON csr.skill_id = sk.skill_id
LEFT JOIN dbo.Student_Skills ss ON s.student_id = ss.student_id AND csr.skill_id = ss.skill_id
ORDER BY s.student_code, cp.career_name, skill_gap DESC;
GO

-- Q26: LEFT JOIN — Find active students who have NOT generated any career prediction yet
SELECT
    s.student_id,
    s.student_code,
    s.full_name,
    s.semester
FROM dbo.Students s
LEFT JOIN dbo.Predictions p ON s.student_id = p.student_id
WHERE s.role = 'student'
  AND s.is_active = 1
  AND p.prediction_id IS NULL;
GO

-- Q27: LEFT JOIN — Find all skills and count how many learning resources each has
SELECT
    sk.skill_name,
    sk.category,
    COUNT(lr.resource_id) AS total_resources
FROM dbo.Skills sk
LEFT JOIN dbo.Learning_Resources lr ON sk.skill_id = lr.skill_id
GROUP BY sk.skill_name, sk.category
ORDER BY total_resources DESC, sk.skill_name;
GO

-- Q28: RIGHT JOIN — Show all career paths even if no student has been predicted for them yet
SELECT
    cp.career_name,
    cp.domain,
    COUNT(p.prediction_id) AS times_predicted
FROM dbo.Predictions p
RIGHT JOIN dbo.Career_Paths cp ON p.career_id = cp.career_id
GROUP BY cp.career_name, cp.domain
ORDER BY times_predicted DESC, cp.career_name;
GO

-- Q29: Multi-Table JOIN — Recommend Learning Resources for detected student skill gaps
SELECT DISTINCT
    s.student_code,
    s.full_name,
    cp.career_name,
    sk.skill_name AS weak_or_missing_skill,
    ISNULL(ss.proficiency_score, 0.00) AS current_score,
    csr.required_score,
    lr.title AS recommended_resource,
    lr.platform,
    lr.difficulty
FROM dbo.Predictions p
INNER JOIN dbo.Students s ON p.student_id = s.student_id
INNER JOIN dbo.Career_Paths cp ON p.career_id = cp.career_id
INNER JOIN dbo.Career_Skill_Requirements csr ON cp.career_id = csr.career_id
INNER JOIN dbo.Skills sk ON csr.skill_id = sk.skill_id
LEFT JOIN dbo.Student_Skills ss ON s.student_id = ss.student_id AND csr.skill_id = ss.skill_id
INNER JOIN dbo.Learning_Resources lr ON sk.skill_id = lr.skill_id
WHERE ISNULL(ss.proficiency_score, 0.00) < csr.required_score
ORDER BY s.student_code, sk.skill_name;
GO

-- Q30: Multi-Table JOIN — Concatenate each student's known technologies using STRING_AGG
SELECT
    s.student_code,
    s.full_name,
    STRING_AGG(t.tech_name, ', ') WITHIN GROUP (ORDER BY t.tech_name) AS tech_stack
FROM dbo.Students s
INNER JOIN dbo.Student_Technologies st ON s.student_id = st.student_id
INNER JOIN dbo.Technologies t ON st.tech_id = t.tech_id
GROUP BY s.student_code, s.full_name
ORDER BY s.student_code;
GO

-- ============================================================================
-- PART D: Subqueries & Set Operations (Q31 - Q38)
-- ============================================================================

-- Q31: Scalar Subquery — Students whose CGPA is strictly above the overall student average
SELECT student_code, full_name, cgpa
FROM dbo.Students
WHERE role = 'student'
  AND cgpa > (SELECT AVG(cgpa) FROM dbo.Students WHERE role = 'student')
ORDER BY cgpa DESC;
GO

-- Q32: Subquery with IN — Students who have completed 'Database Management Systems' (CSE301)
SELECT student_code, full_name, cgpa
FROM dbo.Students
WHERE student_id IN (
    SELECT sc.student_id
    FROM dbo.Student_Courses sc
    INNER JOIN dbo.Courses c ON sc.course_id = c.course_id
    WHERE c.course_code = 'CSE301' AND sc.status = 'Completed'
);
GO

-- Q33: Subquery with NOT IN — Technologies not yet used by any student in the database
SELECT tech_id, tech_name, tech_type
FROM dbo.Technologies
WHERE tech_id NOT IN (SELECT DISTINCT tech_id FROM dbo.Student_Technologies);
GO

-- Q34: EXISTS — Career paths that have at least one prediction with match_score >= 90.00
SELECT cp.career_id, cp.career_name, cp.domain
FROM dbo.Career_Paths cp
WHERE EXISTS (
    SELECT 1
    FROM dbo.Predictions p
    WHERE p.career_id = cp.career_id AND p.match_score >= 90.00
);
GO

-- Q35: NOT EXISTS — Active students who have not yet recorded any skill assessment
SELECT s.student_code, s.full_name, s.semester
FROM dbo.Students s
WHERE s.role = 'student'
  AND s.is_active = 1
  AND NOT EXISTS (
      SELECT 1
      FROM dbo.Student_Skills ss
      WHERE ss.student_id = s.student_id
  );
GO

-- Q36: Correlated Subquery — Each student's single highest-scoring skill
SELECT
    s.student_code,
    s.full_name,
    sk.skill_name AS strongest_skill,
    ss.proficiency_score
FROM dbo.Students s
INNER JOIN dbo.Student_Skills ss ON s.student_id = ss.student_id
INNER JOIN dbo.Skills sk ON ss.skill_id = sk.skill_id
WHERE ss.proficiency_score = (
    SELECT MAX(ss2.proficiency_score)
    FROM dbo.Student_Skills ss2
    WHERE ss2.student_id = s.student_id
)
ORDER BY ss.proficiency_score DESC;
GO

-- Q37: Set Operation (UNION) — Unified directory of student emails and admin emails with label
SELECT student_code AS user_code, full_name, email, 'Student' AS account_type
FROM dbo.Students
WHERE role = 'student'
UNION
SELECT student_code AS user_code, full_name, email, 'Administrator' AS account_type
FROM dbo.Students
WHERE role = 'admin'
ORDER BY account_type, user_code;
GO

-- Q38: Set Operation (INTERSECT & EXCEPT) —
-- Find student IDs who have BOTH completed courses AND taken skill assessments (INTERSECT),
-- and student IDs who have skill assessments but NO predictions yet (EXCEPT)
SELECT student_id FROM dbo.Student_Courses
INTERSECT
SELECT student_id FROM dbo.Student_Skills;

SELECT student_id FROM dbo.Student_Skills
EXCEPT
SELECT student_id FROM dbo.Predictions;
GO

-- ============================================================================
-- PART E: Views, CTEs & Window Functions (Q39 - Q44)
-- ============================================================================

-- Q39: Create View — Student Dashboard Overview (Profile + Skill Count + Best Match)
CREATE OR ALTER VIEW dbo.vw_StudentDashboard AS
SELECT
    s.student_id,
    s.student_code,
    s.full_name,
    d.dept_code,
    s.cgpa,
    s.semester,
    COUNT(DISTINCT ss.skill_id) AS skills_assessed,
    COUNT(DISTINCT st.tech_id)  AS technologies_known,
    MAX(p.match_score)          AS best_match_score
FROM dbo.Students s
INNER JOIN dbo.Departments d ON s.dept_id = d.dept_id
LEFT JOIN dbo.Student_Skills ss ON s.student_id = ss.student_id
LEFT JOIN dbo.Student_Technologies st ON s.student_id = st.student_id
LEFT JOIN dbo.Predictions p ON s.student_id = p.student_id
WHERE s.role = 'student' AND s.is_active = 1
GROUP BY s.student_id, s.student_code, s.full_name, d.dept_code, s.cgpa, s.semester;
GO

-- Query the newly created Student Dashboard view
SELECT * FROM dbo.vw_StudentDashboard ORDER BY best_match_score DESC;
GO

-- Q40: Create View — Comprehensive Skill Gap Report
CREATE OR ALTER VIEW dbo.vw_SkillGapReport AS
SELECT
    s.student_code,
    s.full_name,
    cp.career_name,
    sk.skill_name,
    ISNULL(ss.proficiency_score, 0.00) AS current_score,
    csr.required_score,
    CASE
        WHEN ISNULL(ss.proficiency_score, 0.00) >= csr.required_score THEN 0.00
        ELSE csr.required_score - ISNULL(ss.proficiency_score, 0.00)
    END AS gap_points
FROM dbo.Predictions p
INNER JOIN dbo.Students s ON p.student_id = s.student_id
INNER JOIN dbo.Career_Paths cp ON p.career_id = cp.career_id
INNER JOIN dbo.Career_Skill_Requirements csr ON cp.career_id = csr.career_id
INNER JOIN dbo.Skills sk ON csr.skill_id = sk.skill_id
LEFT JOIN dbo.Student_Skills ss ON s.student_id = ss.student_id AND csr.skill_id = ss.skill_id;
GO

-- Query only unresolved skill gaps from vw_SkillGapReport
SELECT * FROM dbo.vw_SkillGapReport WHERE gap_points > 0 ORDER BY gap_points DESC;
GO

-- Q41: Create View — Department & Career Analytics Summary
CREATE OR ALTER VIEW dbo.vw_DepartmentCareerStats AS
SELECT
    d.dept_code,
    d.dept_name,
    COUNT(DISTINCT s.student_id) AS total_students,
    CAST(AVG(s.cgpa) AS DECIMAL(4,2)) AS avg_dept_cgpa,
    COUNT(p.prediction_id) AS total_predictions,
    CAST(AVG(p.match_score) AS DECIMAL(5,2)) AS avg_match_score
FROM dbo.Departments d
LEFT JOIN dbo.Students s ON d.dept_id = s.dept_id AND s.role = 'student'
LEFT JOIN dbo.Predictions p ON s.student_id = p.student_id
GROUP BY d.dept_code, d.dept_name;
GO

SELECT * FROM dbo.vw_DepartmentCareerStats ORDER BY total_predictions DESC;
GO

-- Q42: Window Function (DENSE_RANK) — Rank students within each department by CGPA
SELECT
    d.dept_code,
    s.student_code,
    s.full_name,
    s.cgpa,
    DENSE_RANK() OVER (PARTITION BY d.dept_code ORDER BY s.cgpa DESC) AS dept_cgpa_rank
FROM dbo.Students s
INNER JOIN dbo.Departments d ON s.dept_id = d.dept_id
WHERE s.role = 'student' AND s.is_active = 1
ORDER BY d.dept_code, dept_cgpa_rank;
GO

-- Q43: CTE + ROW_NUMBER — Retrieve only the latest career prediction for each student
WITH LatestPredictionCTE AS (
    SELECT
        p.student_id,
        cp.career_name,
        p.match_score,
        p.predicted_at,
        ROW_NUMBER() OVER (PARTITION BY p.student_id ORDER BY p.predicted_at DESC) AS rn
    FROM dbo.Predictions p
    INNER JOIN dbo.Career_Paths cp ON p.career_id = cp.career_id
)
SELECT
    s.student_code,
    s.full_name,
    l.career_name AS latest_predicted_career,
    l.match_score,
    l.predicted_at
FROM LatestPredictionCTE l
INNER JOIN dbo.Students s ON l.student_id = s.student_id
WHERE l.rn = 1
ORDER BY l.match_score DESC;
GO

-- Q44: CTE + Weighted Score Engine — Compute live Career Match Score in pure SQL
WITH WeightedMatchCTE AS (
    SELECT
        s.student_id,
        s.student_code,
        s.full_name,
        cp.career_id,
        cp.career_name,
        SUM(
            (CASE
                WHEN ISNULL(ss.proficiency_score, 0.00) >= csr.required_score THEN 1.00
                ELSE ISNULL(ss.proficiency_score, 0.00) / csr.required_score
            END) * csr.weight
        ) / SUM(csr.weight) * 100.00 AS computed_match_pct
    FROM dbo.Students s
    CROSS JOIN dbo.Career_Paths cp
    INNER JOIN dbo.Career_Skill_Requirements csr ON cp.career_id = csr.career_id
    LEFT JOIN dbo.Student_Skills ss ON s.student_id = ss.student_id AND csr.skill_id = ss.skill_id
    WHERE s.student_id = 1
    GROUP BY s.student_id, s.student_code, s.full_name, cp.career_id, cp.career_name
)
SELECT TOP 5
    student_code,
    full_name,
    career_name,
    CAST(computed_match_pct AS DECIMAL(5,2)) AS sql_match_percentage
FROM WeightedMatchCTE
ORDER BY computed_match_pct DESC;
GO

-- ============================================================================
-- PART F: CASE Analytics, Safe DML, Stored Procedure & Trigger (Q45 - Q50)
-- ============================================================================

-- Q45: CASE Expression — Classify students into Academic Standing tiers based on CGPA
SELECT
    student_code,
    full_name,
    cgpa,
    CASE
        WHEN cgpa >= 3.80 THEN 'Summa Cum Laude (Elite)'
        WHEN cgpa >= 3.50 THEN 'Magna Cum Laude (High)'
        WHEN cgpa >= 3.00 THEN 'Good Standing'
        ELSE 'Academic Support Needed'
    END AS academic_tier
FROM dbo.Students
WHERE role = 'student'
ORDER BY cgpa DESC;
GO

-- Q46: CASE + Aggregate — Categorize predictions into Match Confidence bands
SELECT
    CASE
        WHEN match_score >= 90.00 THEN 'Strong Fit (90%+)'
        WHEN match_score >= 80.00 THEN 'Good Fit (80-89%)'
        ELSE 'Developing Fit (<80%)'
    END AS confidence_band,
    COUNT(*) AS total_predictions,
    CAST(AVG(match_score) AS DECIMAL(5,2)) AS avg_band_score
FROM dbo.Predictions
GROUP BY
    CASE
        WHEN match_score >= 90.00 THEN 'Strong Fit (90%+)'
        WHEN match_score >= 80.00 THEN 'Good Fit (80-89%)'
        ELSE 'Developing Fit (<80%)'
    END
ORDER BY avg_band_score DESC;
GO

-- Q47: Transactional UPDATE Demo — Update a student's skill score safely with ROLLBACK
BEGIN TRANSACTION;
    UPDATE dbo.Student_Skills
    SET proficiency_score = 7.50,
        skill_level = 'Intermediate',
        assessed_at = GETDATE()
    WHERE student_id = 1 AND skill_id = 10;

    SELECT student_id, skill_id, proficiency_score, skill_level
    FROM dbo.Student_Skills
    WHERE student_id = 1 AND skill_id = 10;
ROLLBACK TRANSACTION; -- Rolled back so seed data remains intact during script runs
GO

-- Q48: Transactional Soft-Delete Demo — Deactivate an inactive/graduated student safely
BEGIN TRANSACTION;
    UPDATE dbo.Students
    SET is_active = 0
    WHERE student_code = 'NUB-2024-011';

    SELECT student_code, full_name, is_active
    FROM dbo.Students
    WHERE student_code = 'NUB-2024-011';
ROLLBACK TRANSACTION; -- Rolled back so seed data remains intact during script runs
GO

-- Q49: Stored Procedure — Fetch complete Skill Gap & Resource Roadmap for a given Student
CREATE OR ALTER PROCEDURE dbo.sp_GetStudentCareerGap
    @StudentCode NVARCHAR(20)
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        s.student_code,
        s.full_name,
        cp.career_name AS target_career,
        p.match_score,
        sk.skill_name,
        ISNULL(ss.proficiency_score, 0.00) AS current_score,
        csr.required_score,
        CASE
            WHEN ISNULL(ss.proficiency_score, 0.00) >= csr.required_score THEN 0.00
            ELSE csr.required_score - ISNULL(ss.proficiency_score, 0.00)
        END AS skill_gap,
        lr.title AS recommended_resource,
        lr.platform
    FROM dbo.Students s
    INNER JOIN dbo.Predictions p ON s.student_id = p.student_id
    INNER JOIN dbo.Career_Paths cp ON p.career_id = cp.career_id
    INNER JOIN dbo.Career_Skill_Requirements csr ON cp.career_id = csr.career_id
    INNER JOIN dbo.Skills sk ON csr.skill_id = sk.skill_id
    LEFT JOIN dbo.Student_Skills ss ON s.student_id = ss.student_id AND csr.skill_id = ss.skill_id
    LEFT JOIN dbo.Learning_Resources lr ON sk.skill_id = lr.skill_id
    WHERE s.student_code = @StudentCode
      AND p.prediction_id = (
          SELECT TOP 1 p2.prediction_id
          FROM dbo.Predictions p2
          WHERE p2.student_id = s.student_id
          ORDER BY p2.predicted_at DESC
      )
    ORDER BY skill_gap DESC;
END;
GO

-- Execute the Stored Procedure for student NUB-2024-001
EXEC dbo.sp_GetStudentCareerGap @StudentCode = 'NUB-2024-001';
GO

-- Q50: Trigger — Prevent predictions from being saved for inactive student accounts
CREATE OR ALTER TRIGGER dbo.trg_ValidateActiveStudentPrediction
ON dbo.Predictions
AFTER INSERT
AS
BEGIN
    SET NOCOUNT ON;

    IF EXISTS (
        SELECT 1
        FROM inserted i
        INNER JOIN dbo.Students s ON i.student_id = s.student_id
        WHERE s.is_active = 0
    )
    BEGIN
        RAISERROR('Cannot generate career prediction for an inactive student account.', 16, 1);
        ROLLBACK TRANSACTION;
        RETURN;
    END
END;
GO
