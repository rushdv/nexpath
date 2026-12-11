-- ============================================================================
-- NexPath: Career Path Prediction System - Complete MS SQL Server 2022 Script
-- Course:      CSE 2367: Database Management Systems Lab Works (Section 6B)
-- File:        database/NexPathDB_Complete.sql
-- Target DBMS: Microsoft SQL Server 2022 (T-SQL / SSMS)
-- How to Run:  Open this file in SQL Server Management Studio (SSMS 2022) and
--              press F5 (Execute) to run the entire project in one execution:
--                Part 1: Create Database, 12 Normalized (3NF) Tables & Indexes
--                Part 2: Populate 282 Sample Rows & Verify Table Row Counts
--                Part 3: Execute All 50 DBMS Queries (Q01 - Q50), Views, CTEs,
--                        Stored Procedure & Trigger
-- ============================================================================

-- ############################################################################
-- SECTION 1: DATABASE, SCHEMA, CONSTRAINTS & INDEXES (from 01_schema.sql)
-- ############################################################################

IF DB_ID('NexPathDB') IS NULL
BEGIN
    CREATE DATABASE NexPathDB;
END
GO

USE NexPathDB;
GO

-- ============================================================================
-- Drop existing tables in reverse foreign-key dependency order
-- (Makes this script safely re-runnable in SSMS)
-- ============================================================================
IF OBJECT_ID('dbo.Learning_Resources', 'U') IS NOT NULL DROP TABLE dbo.Learning_Resources;
IF OBJECT_ID('dbo.Predictions', 'U') IS NOT NULL DROP TABLE dbo.Predictions;
IF OBJECT_ID('dbo.Career_Skill_Requirements', 'U') IS NOT NULL DROP TABLE dbo.Career_Skill_Requirements;
IF OBJECT_ID('dbo.Career_Paths', 'U') IS NOT NULL DROP TABLE dbo.Career_Paths;
IF OBJECT_ID('dbo.Student_Technologies', 'U') IS NOT NULL DROP TABLE dbo.Student_Technologies;
IF OBJECT_ID('dbo.Technologies', 'U') IS NOT NULL DROP TABLE dbo.Technologies;
IF OBJECT_ID('dbo.Student_Skills', 'U') IS NOT NULL DROP TABLE dbo.Student_Skills;
IF OBJECT_ID('dbo.Skills', 'U') IS NOT NULL DROP TABLE dbo.Skills;
IF OBJECT_ID('dbo.Student_Courses', 'U') IS NOT NULL DROP TABLE dbo.Student_Courses;
IF OBJECT_ID('dbo.Courses', 'U') IS NOT NULL DROP TABLE dbo.Courses;
IF OBJECT_ID('dbo.Students', 'U') IS NOT NULL DROP TABLE dbo.Students;
IF OBJECT_ID('dbo.Departments', 'U') IS NOT NULL DROP TABLE dbo.Departments;
GO

-- ============================================================================
-- MODULE 1: Student & Academic Profile (Tables 1 - 4)
-- ============================================================================

-- 1. Departments
CREATE TABLE dbo.Departments (
    dept_id      INT IDENTITY(1,1) PRIMARY KEY,
    dept_code    NVARCHAR(10)  NOT NULL UNIQUE,
    dept_name    NVARCHAR(100) NOT NULL,
    faculty_name NVARCHAR(100) NOT NULL
);
GO

-- 2. Students
CREATE TABLE dbo.Students (
    student_id    INT IDENTITY(1,1) PRIMARY KEY,
    student_code  NVARCHAR(20)  NOT NULL UNIQUE,
    full_name     NVARCHAR(100) NOT NULL,
    email         NVARCHAR(120) NOT NULL UNIQUE,
    password_hash NVARCHAR(255) NOT NULL,
    cgpa          DECIMAL(3,2)  NOT NULL CHECK (cgpa BETWEEN 0.00 AND 4.00),
    semester      INT           NOT NULL CHECK (semester BETWEEN 1 AND 12),
    dept_id       INT           NOT NULL,
    role          NVARCHAR(10)  NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'admin')),
    is_active     BIT           NOT NULL DEFAULT 1,
    created_at    DATETIME2     NOT NULL DEFAULT GETDATE(),
    CONSTRAINT FK_Students_Departments FOREIGN KEY (dept_id)
        REFERENCES dbo.Departments(dept_id)
);
GO

-- 3. Courses
CREATE TABLE dbo.Courses (
    course_id    INT IDENTITY(1,1) PRIMARY KEY,
    course_code  NVARCHAR(20)  NOT NULL UNIQUE,
    course_name  NVARCHAR(120) NOT NULL,
    category     NVARCHAR(50)  NOT NULL,
    credit_hours INT           NOT NULL CHECK (credit_hours BETWEEN 1 AND 6)
);
GO

-- 4. Student_Courses (Junction Table: Students <-> Courses)
CREATE TABLE dbo.Student_Courses (
    student_id         INT          NOT NULL,
    course_id          INT          NOT NULL,
    grade              NVARCHAR(5)  NULL,
    status             NVARCHAR(20) NOT NULL CHECK (status IN ('Completed', 'In Progress')),
    completed_semester INT          NULL CHECK (completed_semester BETWEEN 1 AND 12),
    CONSTRAINT PK_Student_Courses PRIMARY KEY (student_id, course_id),
    CONSTRAINT FK_StudentCourses_Students FOREIGN KEY (student_id)
        REFERENCES dbo.Students(student_id) ON DELETE CASCADE,
    CONSTRAINT FK_StudentCourses_Courses FOREIGN KEY (course_id)
        REFERENCES dbo.Courses(course_id) ON DELETE CASCADE
);
GO

-- ============================================================================
-- MODULE 2: Skills & Tech Stack (Tables 5 - 8)
-- ============================================================================

-- 5. Skills
CREATE TABLE dbo.Skills (
    skill_id    INT IDENTITY(1,1) PRIMARY KEY,
    skill_name  NVARCHAR(80)  NOT NULL UNIQUE,
    category    NVARCHAR(50)  NOT NULL,
    description NVARCHAR(255) NOT NULL
);
GO

-- 6. Student_Skills (Junction Table: Students <-> Skills)
CREATE TABLE dbo.Student_Skills (
    student_id        INT          NOT NULL,
    skill_id          INT          NOT NULL,
    proficiency_score DECIMAL(4,2) NOT NULL CHECK (proficiency_score BETWEEN 1.00 AND 10.00),
    skill_level       NVARCHAR(20) NOT NULL CHECK (skill_level IN ('Beginner', 'Intermediate', 'Advanced')),
    assessed_at       DATETIME2    NOT NULL DEFAULT GETDATE(),
    CONSTRAINT PK_Student_Skills PRIMARY KEY (student_id, skill_id),
    CONSTRAINT FK_StudentSkills_Students FOREIGN KEY (student_id)
        REFERENCES dbo.Students(student_id) ON DELETE CASCADE,
    CONSTRAINT FK_StudentSkills_Skills FOREIGN KEY (skill_id)
        REFERENCES dbo.Skills(skill_id) ON DELETE CASCADE
);
GO

-- 7. Technologies
CREATE TABLE dbo.Technologies (
    tech_id   INT IDENTITY(1,1) PRIMARY KEY,
    tech_name NVARCHAR(80) NOT NULL UNIQUE,
    tech_type NVARCHAR(30) NOT NULL CHECK (tech_type IN ('Language', 'Framework', 'Tool', 'Database', 'Cloud'))
);
GO

-- 8. Student_Technologies (Junction Table: Students <-> Technologies)
CREATE TABLE dbo.Student_Technologies (
    student_id       INT          NOT NULL,
    tech_id          INT          NOT NULL,
    experience_level NVARCHAR(20) NOT NULL CHECK (experience_level IN ('Basic', 'Intermediate', 'Proficient')),
    years_used       DECIMAL(3,1) NOT NULL CHECK (years_used >= 0),
    CONSTRAINT PK_Student_Technologies PRIMARY KEY (student_id, tech_id),
    CONSTRAINT FK_StudentTech_Students FOREIGN KEY (student_id)
        REFERENCES dbo.Students(student_id) ON DELETE CASCADE,
    CONSTRAINT FK_StudentTech_Technologies FOREIGN KEY (tech_id)
        REFERENCES dbo.Technologies(tech_id) ON DELETE CASCADE
);
GO

-- ============================================================================
-- MODULE 3: Careers, Predictions & Gap Roadmap (Tables 9 - 12)
-- ============================================================================

-- 9. Career_Paths (Migrated & normalized from legacy careers.csv)
CREATE TABLE dbo.Career_Paths (
    career_id      INT IDENTITY(1,1) PRIMARY KEY,
    career_name    NVARCHAR(100) NOT NULL UNIQUE,
    domain         NVARCHAR(60)  NOT NULL,
    avg_salary_usd INT           NOT NULL CHECK (avg_salary_usd > 0),
    demand_level   NVARCHAR(20)  NOT NULL CHECK (demand_level IN ('Moderate', 'High', 'Very High')),
    description    NVARCHAR(300) NOT NULL
);
GO

-- 10. Career_Skill_Requirements (Junction Table: Career_Paths <-> Skills)
CREATE TABLE dbo.Career_Skill_Requirements (
    career_id      INT          NOT NULL,
    skill_id       INT          NOT NULL,
    required_score DECIMAL(4,2) NOT NULL CHECK (required_score BETWEEN 1.00 AND 10.00),
    weight         DECIMAL(3,2) NOT NULL CHECK (weight BETWEEN 0.05 AND 1.00),
    CONSTRAINT PK_Career_Skill_Requirements PRIMARY KEY (career_id, skill_id),
    CONSTRAINT FK_CareerReq_Careers FOREIGN KEY (career_id)
        REFERENCES dbo.Career_Paths(career_id) ON DELETE CASCADE,
    CONSTRAINT FK_CareerReq_Skills FOREIGN KEY (skill_id)
        REFERENCES dbo.Skills(skill_id) ON DELETE CASCADE
);
GO

-- 11. Predictions
CREATE TABLE dbo.Predictions (
    prediction_id INT IDENTITY(1,1) PRIMARY KEY,
    student_id    INT           NOT NULL,
    career_id     INT           NOT NULL,
    match_score   DECIMAL(5,2)  NOT NULL CHECK (match_score BETWEEN 0.00 AND 100.00),
    ai_summary    NVARCHAR(500) NULL,
    predicted_at  DATETIME2     NOT NULL DEFAULT GETDATE(),
    CONSTRAINT FK_Predictions_Students FOREIGN KEY (student_id)
        REFERENCES dbo.Students(student_id) ON DELETE CASCADE,
    CONSTRAINT FK_Predictions_Careers FOREIGN KEY (career_id)
        REFERENCES dbo.Career_Paths(career_id)
);
GO

-- 12. Learning_Resources
CREATE TABLE dbo.Learning_Resources (
    resource_id  INT IDENTITY(1,1) PRIMARY KEY,
    skill_id     INT           NOT NULL,
    title        NVARCHAR(150) NOT NULL,
    platform     NVARCHAR(60)  NOT NULL,
    difficulty   NVARCHAR(20)  NOT NULL CHECK (difficulty IN ('Beginner', 'Intermediate', 'Advanced')),
    resource_url NVARCHAR(255) NOT NULL,
    CONSTRAINT FK_LearningResources_Skills FOREIGN KEY (skill_id)
        REFERENCES dbo.Skills(skill_id) ON DELETE CASCADE
);
GO

-- ============================================================================
-- Non-Clustered Foreign Key Indexes for Query Performance
-- ============================================================================
CREATE NONCLUSTERED INDEX IX_Students_DeptId          ON dbo.Students(dept_id);
CREATE NONCLUSTERED INDEX IX_Predictions_StudentId    ON dbo.Predictions(student_id);
CREATE NONCLUSTERED INDEX IX_Predictions_CareerId     ON dbo.Predictions(career_id);
CREATE NONCLUSTERED INDEX IX_LearningResources_Skill  ON dbo.Learning_Resources(skill_id);
GO

-- ############################################################################
-- SECTION 2: SAMPLE DATA INSERTION - 282 ROWS (from 02_seed_data.sql)
-- ############################################################################

-- ============================================================================
-- 1. Departments (10 rows, IDs 1..10)
-- ============================================================================
INSERT INTO dbo.Departments (dept_code, dept_name, faculty_name) VALUES
('CSE', 'Computer Science & Engineering',       'Faculty of Science & Engineering'),
('SWE', 'Software Engineering',                   'Faculty of Science & Engineering'),
('DS',  'Data Science & Analytics',               'Faculty of Science & Engineering'),
('CS',  'Computer Science',                       'Faculty of Science & Engineering'),
('EEE', 'Electrical & Electronic Engineering',    'Faculty of Science & Engineering'),
('IT',  'Information Technology',                 'Faculty of Science & Engineering'),
('AI',  'Artificial Intelligence & Robotics',     'Faculty of Science & Engineering'),
('CYB', 'Cybersecurity & Digital Forensics',      'Faculty of Science & Engineering'),
('MIS', 'Management Information Systems',         'Faculty of Business & Technology'),
('BBA', 'Business Analytics & Administration',    'Faculty of Business & Technology');
GO

-- ============================================================================
-- 2. Students (15 rows, IDs 1..15: 13 students + 2 admins, 14 active + 1 inactive)
-- ============================================================================
INSERT INTO dbo.Students (student_code, full_name, email, password_hash, cgpa, semester, dept_id, role, is_active) VALUES
('NUB-2024-001', 'Shihab Shahriar',      'shihab@nexpath.edu.bd',   'ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f', 3.88, 7, 1, 'student', 1),
('NUB-2024-002', 'Sajib Saha',           'sajib@nexpath.edu.bd',    'ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f', 3.92, 7, 1, 'student', 1),
('NUB-2024-003', 'Abrar Mueed',          'abrar@nexpath.edu.bd',    'ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f', 3.79, 6, 2, 'student', 1),
('NUB-2024-004', 'Nusrat Jahan',     'nusrat@nexpath.edu.bd',   'ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f', 3.95, 8, 3, 'student', 1),
('NUB-2024-005', 'Tanvir Ahmed',         'tanvir@nexpath.edu.bd',   'ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f', 3.45, 6, 8, 'student', 1),
('NUB-2024-006', 'Farhana Akter',        'farhana@nexpath.edu.bd',  'ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f', 3.67, 5, 2, 'student', 1),
('NUB-2024-007', 'Mahmudul Hasan',       'mahmud@nexpath.edu.bd',   'ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f', 3.32, 7, 6, 'student', 1),
('NUB-2024-008', 'Tasnim Tabassum',      'tasnim@nexpath.edu.bd',   'ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f', 3.81, 8, 7, 'student', 1),
('NUB-2024-009', 'Rafiqul Islam',        'rafiq@nexpath.edu.bd',    'ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f', 3.18, 5, 5, 'student', 1),
('NUB-2024-010', 'Samira Rahman',        'samira@nexpath.edu.bd',   'ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f', 3.60, 6, 9, 'student', 1),
('NUB-2024-011', 'Mehedi Hasan',         'mehedi@nexpath.edu.bd',   'ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f', 3.12, 4, 4, 'student', 1),
('NUB-2024-012', 'Zarin Tasnim',         'zarin@nexpath.edu.bd',    'ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f', 3.54, 4, 10, 'student', 1),
('NUB-2024-013', 'Nabil Chowdhury',      'nabil@nexpath.edu.bd',    'ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f', 2.85, 5, 1, 'student', 0),
('ADM-2024-001', 'Dr. Kamal Uddin',      'kamal.admin@nexpath.edu.bd', '8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918', 3.96, 8, 1, 'admin', 1),
('ADM-2024-002', 'Ayesha Siddika',       'ayesha.admin@nexpath.edu.bd','8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918', 3.90, 8, 2, 'admin', 1);
GO

-- ============================================================================
-- 3. Courses (12 rows, IDs 1..12)
-- ============================================================================
INSERT INTO dbo.Courses (course_code, course_name, category, credit_hours) VALUES
('CSE101', 'Structured Programming in C',          'Core Programming', 3),
('CSE201', 'Data Structures & Algorithms',         'Core Programming', 3),
('CSE301', 'Database Management Systems',          'Data & Storage',   3),
('CSE305', 'Computer Networks & Protocols',        'Infrastructure',   3),
('CSE310', 'Operating Systems Architecture',       'Systems',          3),
('CSE401', 'Artificial Intelligence & ML',         'AI & Data',        3),
('CSE405', 'Modern Web Application Engineering',   'Web Engineering',  3),
('CSE410', 'Cybersecurity & Ethical Hacking',      'Security',         3),
('CSE415', 'Cloud Computing & DevOps',             'Cloud & DevOps',   3),
('DS302',  'Data Science & Statistical Modeling',  'AI & Data',        3),
('SWE304', 'Software Architecture & UI/UX Design', 'Software Design',  3),
('CSE420', 'Distributed Systems & Cloud Security', 'Systems',          3);
GO

-- ============================================================================
-- 4. Student_Courses (30 rows)
-- ============================================================================
INSERT INTO dbo.Student_Courses (student_id, course_id, grade, status, completed_semester) VALUES
(1,  1, 'A+', 'Completed',   1),
(1,  2, 'A+', 'Completed',   3),
(1,  3, 'A',  'Completed',   5),
(1,  7, 'A+', 'Completed',   6),
(1,  9, NULL, 'In Progress', NULL),
(2,  2, 'A+', 'Completed',   3),
(2,  3, 'A+', 'Completed',   5),
(2,  6, 'A+', 'Completed',   6),
(2, 10, 'A',  'Completed',   6),
(3,  3, 'A',  'Completed',   4),
(3,  7, 'A+', 'Completed',   5),
(3, 11, 'A',  'Completed',   5),
(4,  3, 'A+', 'Completed',   4),
(4,  6, 'A+', 'Completed',   6),
(4, 10, 'A+', 'Completed',   7),
(5,  4, 'A',  'Completed',   4),
(5,  5, 'B+', 'Completed',   5),
(5,  8, 'A+', 'Completed',   6),
(6,  7, 'A',  'Completed',   4),
(6, 11, 'A+', 'Completed',   5),
(7,  4, 'B+', 'Completed',   5),
(7,  9, 'A',  'Completed',   6),
(7, 12, NULL, 'In Progress', NULL),
(8,  6, 'A+', 'Completed',   6),
(8, 10, 'A',  'Completed',   7),
(9,  4, 'B',  'Completed',   4),
(9,  5, 'B+', 'Completed',   5),
(10, 3, 'A',  'Completed',   5),
(10, 11,'A-', 'Completed',   5),
(11, 1, 'B+', 'Completed',   2);
GO

-- ============================================================================
-- 5. Skills (12 rows, IDs 1..12)
-- ============================================================================
INSERT INTO dbo.Skills (skill_name, category, description) VALUES
('Programming & Algorithms',     'Core Engineering', 'Problem solving, OOP, data structures, and algorithmic complexity'),
('Computer Networking',          'Infrastructure',   'TCP/IP, routing, DNS, HTTP, load balancing, and network diagnostics'),
('UI/UX & System Design',        'Design',           'Wireframing, usability heuristics, responsive design, and component architecture'),
('Data Analytics & Statistics',  'Data',             'Exploratory data analysis, probability, hypothesis testing, and BI visualization'),
('Technical Communication',      'Soft Skills',      'Documentation, stakeholder alignment, presentations, and team leadership'),
('Cybersecurity & Risk',         'Security',         'Threat modeling, vulnerability assessment, OWASP Top 10, and IAM'),
('Machine Learning & AI',        'AI & Data',        'Supervised/unsupervised learning, neural networks, and model evaluation'),
('Full-Stack Web Development',   'Software',         'Frontend/backend APIs, SSR, state management, and web security'),
('Database Engineering & SQL',   'Data',             'Relational modeling, normalization, query optimization, and T-SQL/PostgreSQL'),
('Cloud & DevOps Automation',    'Infrastructure',   'CI/CD pipelines, containerization, IaC, and cloud deployment'),
('Mobile App Development',       'Software',         'Cross-platform/native mobile UI, offline storage, and REST/GraphQL integration'),
('Software Testing & QA',        'Quality',          'Unit testing, integration suites, automated E2E testing, and bug triage');
GO

-- ============================================================================
-- 6. Student_Skills (45 rows — varied scores for realistic Gap Analysis)
-- ============================================================================
INSERT INTO dbo.Student_Skills (student_id, skill_id, proficiency_score, skill_level) VALUES
-- Student 1 (Shihab - Full Stack / Software Eng profile)
(1,  1, 8.50, 'Advanced'),
(1,  2, 5.50, 'Intermediate'),
(1,  3, 6.50, 'Intermediate'),
(1,  8, 8.80, 'Advanced'),
(1,  9, 7.20, 'Intermediate'),
(1, 10, 4.50, 'Intermediate'),
-- Student 2 (Sajib - AI / ML profile)
(2,  1, 9.00, 'Advanced'),
(2,  4, 8.75, 'Advanced'),
(2,  7, 8.90, 'Advanced'),
(2,  9, 6.80, 'Intermediate'),
(2,  5, 5.00, 'Intermediate'),
-- Student 3 (Abrar - Backend / DBA / Full Stack profile)
(3,  1, 7.60, 'Advanced'),
(3,  2, 5.20, 'Intermediate'),
(3,  6, 4.80, 'Intermediate'),
(3,  8, 7.40, 'Intermediate'),
(3,  9, 8.90, 'Advanced'),
-- Student 4 (Nusrat - Data Scientist profile)
(4,  1, 7.20, 'Intermediate'),
(4,  4, 9.40, 'Advanced'),
(4,  5, 7.80, 'Advanced'),
(4,  7, 8.20, 'Advanced'),
(4,  9, 7.90, 'Advanced'),
-- Student 5 (Tanvir - Cybersecurity profile)
(5,  1, 6.00, 'Intermediate'),
(5,  2, 7.80, 'Advanced'),
(5,  6, 8.60, 'Advanced'),
(5, 10, 4.20, 'Intermediate'),
-- Student 6 (Farhana - UI/UX & Frontend profile)
(6,  1, 6.20, 'Intermediate'),
(6,  3, 8.90, 'Advanced'),
(6,  5, 7.50, 'Advanced'),
(6,  8, 7.80, 'Advanced'),
-- Student 7 (Mahmudul - Cloud / DevOps profile)
(7,  1, 6.40, 'Intermediate'),
(7,  2, 7.60, 'Advanced'),
(7,  6, 5.50, 'Intermediate'),
(7, 10, 8.10, 'Advanced'),
-- Student 8 (Tasnim - AI / ML profile)
(8,  1, 8.00, 'Advanced'),
(8,  4, 8.30, 'Advanced'),
(8,  7, 8.60, 'Advanced'),
-- Student 9 (Rafiqul - Networking / Embedded)
(9,  1, 5.80, 'Intermediate'),
(9,  2, 7.40, 'Intermediate'),
(9,  6, 4.60, 'Intermediate'),
-- Student 10 (Samira - Technical PM / BI)
(10, 3, 6.80, 'Intermediate'),
(10, 4, 7.40, 'Intermediate'),
(10, 5, 8.70, 'Advanced'),
-- Student 11 (Mehedi - Beginner, no predictions yet)
(11, 1, 4.20, 'Beginner'),
(11, 8, 3.80, 'Beginner'),
-- Student 12 (Zarin - Beginner/Intermediate, no predictions yet)
(12, 4, 5.90, 'Intermediate');
GO

-- ============================================================================
-- 7. Technologies (15 rows, IDs 1..15)
-- ============================================================================
INSERT INTO dbo.Technologies (tech_name, tech_type) VALUES
('Python',               'Language'),
('TypeScript',           'Language'),
('C / C++',              'Language'),
('Java',                 'Language'),
('Go',                   'Language'),
('SQL',                  'Database'),
('Microsoft SQL Server', 'Database'),
('MongoDB',              'Database'),
('Next.js / React',      'Framework'),
('Node.js / Express',    'Framework'),
('PyTorch / TensorFlow', 'Framework'),
('Docker',               'Tool'),
('Git & GitHub',         'Tool'),
('Linux Administration', 'Tool'),
('Microsoft Azure',      'Cloud');
GO

-- ============================================================================
-- 8. Student_Technologies (35 rows)
-- ============================================================================
INSERT INTO dbo.Student_Technologies (student_id, tech_id, experience_level, years_used) VALUES
(1,  2, 'Proficient',   2.5),
(1,  3, 'Proficient',   2.0),
(1,  9, 'Proficient',   2.0),
(1, 10, 'Proficient',   2.0),
(1, 13, 'Proficient',   3.0),
(2,  1, 'Proficient',   3.0),
(2,  6, 'Intermediate', 1.5),
(2, 11, 'Proficient',   2.0),
(2, 13, 'Proficient',   2.5),
(3,  6, 'Proficient',   2.5),
(3,  7, 'Proficient',   2.0),
(3, 10, 'Intermediate', 1.5),
(3, 13, 'Proficient',   2.0),
(4,  1, 'Proficient',   3.0),
(4,  6, 'Proficient',   2.5),
(4,  7, 'Intermediate', 1.5),
(4, 11, 'Intermediate', 1.5),
(5,  1, 'Intermediate', 1.5),
(5, 14, 'Proficient',   2.5),
(5, 12, 'Basic',        0.5),
(6,  2, 'Intermediate', 1.5),
(6,  9, 'Proficient',   2.0),
(6, 13, 'Intermediate', 1.5),
(7, 12, 'Proficient',   2.0),
(7, 14, 'Proficient',   2.5),
(7, 15, 'Intermediate', 1.5),
(8,  1, 'Proficient',   2.5),
(8, 11, 'Proficient',   2.0),
(9,  3, 'Intermediate', 1.5),
(9, 14, 'Intermediate', 1.0),
(10, 6, 'Intermediate', 1.5),
(10, 7, 'Intermediate', 1.0),
(11, 3, 'Basic',        0.5),
(11,13, 'Basic',        0.5),
(12, 6, 'Basic',        0.8);
GO

-- ============================================================================
-- 9. Career_Paths (15 rows, IDs 1..15)
-- ============================================================================
INSERT INTO dbo.Career_Paths (career_name, domain, avg_salary_usd, demand_level, description) VALUES
('Software Engineer',                   'Software Development', 115000, 'Very High', 'Designs, builds, and maintains scalable software applications and core systems'),
('Full Stack Developer',                'Web Engineering',      110000, 'Very High', 'Builds end-to-end web apps across frontend UI, backend APIs, and databases'),
('Frontend Engineer',                   'Web Engineering',      102000, 'High',      'Specializes in accessible, performant UI engineering with TypeScript and React'),
('Backend Engineer',                    'Software Development', 118000, 'Very High', 'Architects high-throughput APIs, business logic, authentication, and data layers'),
('Mobile App Developer',                'Mobile Engineering',   105000, 'High',      'Develops native and cross-platform iOS/Android mobile experiences'),
('AI / Machine Learning Engineer',      'AI & Data Science',    138000, 'Very High', 'Builds, trains, and deploys production ML models and intelligent systems'),
('Data Scientist',                      'AI & Data Science',    128000, 'Very High', 'Extracts actionable insights through statistical modeling and predictive analytics'),
('Data Engineer',                       'Data Engineering',     125000, 'Very High', 'Designs ETL/ELT pipelines, data warehouses, and reliable analytical storage'),
('Database Administrator (DBA)',        'Data Engineering',     104000, 'High',      'Manages relational database performance, security, backups, and high availability'),
('Cybersecurity Analyst / SOC',         'Cybersecurity',        108000, 'Very High', 'Monitors threats, investigates incidents, and hardens enterprise infrastructure'),
('Penetration Tester / Ethical Hacker', 'Cybersecurity',        116000, 'High',      'Conducts authorized security assessments to uncover and remediate vulnerabilities'),
('Cloud Solutions Architect',           'Cloud & DevOps',       142000, 'Very High', 'Designs resilient, cost-effective cloud infrastructure across Azure/AWS/GCP'),
('DevOps Engineer',                     'Cloud & DevOps',       124000, 'Very High', 'Automates CI/CD pipelines, container orchestration, and observability'),
('UI/UX & Product Designer',            'Design & Product',      98000, 'High',      'Crafts user research, prototypes, design systems, and intuitive product flows'),
('Technical Product Manager',           'Design & Product',     132000, 'High',      'Aligns engineering execution, analytics, and user needs into product strategy');
GO

-- ============================================================================
-- 10. Career_Skill_Requirements (45 rows — 3 key skills per Career_Path)
-- ============================================================================
INSERT INTO dbo.Career_Skill_Requirements (career_id, skill_id, required_score, weight) VALUES
-- 1. Software Engineer
(1,  1, 8.00, 0.50), (1,  9, 6.50, 0.25), (1, 12, 6.00, 0.25),
-- 2. Full Stack Developer
(2,  8, 8.00, 0.45), (2,  9, 7.50, 0.30), (2, 10, 6.00, 0.25),
-- 3. Frontend Engineer
(3,  3, 7.50, 0.40), (3,  8, 8.00, 0.45), (3,  5, 6.00, 0.15),
-- 4. Backend Engineer
(4,  1, 7.50, 0.35), (4,  9, 8.50, 0.40), (4,  6, 6.50, 0.25),
-- 5. Mobile App Developer
(5, 11, 8.00, 0.50), (5,  3, 6.50, 0.25), (5,  1, 7.00, 0.25),
-- 6. AI / Machine Learning Engineer
(6,  7, 8.50, 0.45), (6,  1, 8.00, 0.30), (6,  4, 8.00, 0.25),
-- 7. Data Scientist
(7,  4, 8.50, 0.45), (7,  7, 8.00, 0.35), (7,  9, 7.00, 0.20),
-- 8. Data Engineer
(8,  9, 8.50, 0.45), (8,  4, 7.50, 0.30), (8, 10, 7.00, 0.25),
-- 9. Database Administrator (DBA)
(9,  9, 9.00, 0.50), (9,  6, 7.00, 0.30), (9,  2, 6.00, 0.20),
-- 10. Cybersecurity Analyst / SOC
(10, 6, 8.50, 0.50), (10, 2, 7.50, 0.30), (10,10, 6.00, 0.20),
-- 11. Penetration Tester / Ethical Hacker
(11, 6, 9.00, 0.50), (11, 2, 8.00, 0.30), (11, 1, 6.50, 0.20),
-- 12. Cloud Solutions Architect
(12,10, 8.50, 0.45), (12, 2, 7.50, 0.30), (12, 6, 7.00, 0.25),
-- 13. DevOps Engineer
(13,10, 8.50, 0.50), (13, 2, 7.00, 0.25), (13, 1, 6.50, 0.25),
-- 14. UI/UX & Product Designer
(14, 3, 8.50, 0.55), (14, 5, 7.50, 0.25), (14, 8, 6.00, 0.20),
-- 15. Technical Product Manager
(15, 5, 8.50, 0.45), (15, 4, 7.00, 0.30), (15, 3, 6.50, 0.25);
GO

-- ============================================================================
-- 11. Predictions (15 rows — Students 1..10 have predictions; 11..13 do not)
-- ============================================================================
INSERT INTO dbo.Predictions (student_id, career_id, match_score, ai_summary, predicted_at) VALUES
(1,  2, 91.50, 'Strong Full-Stack web and algorithmic foundation; improve Cloud & DevOps automation to reach senior readiness.', DATEADD(DAY, -20, GETDATE())),
(1,  1, 86.25, 'Solid core engineering and SQL proficiency; add formal automated testing skills.',                              DATEADD(DAY, -5,  GETDATE())),
(2,  6, 94.80, 'Exceptional match for AI/ML Engineering driven by top scores in Algorithms, Analytics, and Machine Learning.',  DATEADD(DAY, -18, GETDATE())),
(2,  7, 88.40, 'Very strong secondary fit for Data Science; strengthening SQL querying will boost pipeline efficiency.',        DATEADD(DAY, -4,  GETDATE())),
(3,  4, 87.60, 'High Database Engineering and Backend aptitude; deepen Cybersecurity fundamentals for production APIs.',        DATEADD(DAY, -15, GETDATE())),
(3,  9, 89.10, 'Standout relational database modeling and SQL mastery aligns closely with DBA leadership.',                     DATEADD(DAY, -2,  GETDATE())),
(4,  7, 93.40, 'Elite Data Analytics and ML profile makes Data Scientist the premier career recommendation.',                  DATEADD(DAY, -12, GETDATE())),
(4,  8, 84.70, 'Strong SQL and analytical background; gain Docker/Cloud automation for Data Engineering roles.',               DATEADD(DAY, -3,  GETDATE())),
(5, 10, 89.90, 'High Networking and Cybersecurity scores fit SOC Analyst; build Cloud & DevOps scripting fluency.',           DATEADD(DAY, -10, GETDATE())),
(6, 14, 90.20, 'Strong UI/UX Design and Communication skills align cleanly with Product Designer track.',                     DATEADD(DAY, -9,  GETDATE())),
(6,  3, 85.80, 'Balanced React/TypeScript frontend skill set supports Frontend Engineer transition.',                          DATEADD(DAY, -1,  GETDATE())),
(7, 13, 88.10, 'Hands-on Docker, Linux, and Azure experience makes DevOps Engineer an ideal match.',                          DATEADD(DAY, -8,  GETDATE())),
(8,  6, 90.50, 'Strong PyTorch/ML foundation and high analytics aptitude match AI/ML Engineer requirements.',                   DATEADD(DAY, -7,  GETDATE())),
(9, 10, 74.20, 'Good networking baseline; complete dedicated Cybersecurity & Cloud coursework to close skill gaps.',          DATEADD(DAY, -6,  GETDATE())),
(10,15, 86.90, 'High Technical Communication and Data Analytics skills fit Technical Product Management.',                   DATEADD(DAY, -5,  GETDATE()));
GO

-- ============================================================================
-- 12. Learning_Resources (15 rows — covering all 12 skills)
-- ============================================================================
INSERT INTO dbo.Learning_Resources (skill_id, title, platform, difficulty, resource_url) VALUES
(1,  'Algorithms Specialization',                        'Coursera',        'Intermediate', 'https://www.coursera.org/specializations/algorithms'),
(2,  'Computer Networking: A Top-Down Approach Lab',     'MIT OCW',         'Intermediate', 'https://ocw.mit.edu/courses/electrical-engineering-and-computer-science/'),
(3,  'Google UX Design Professional Certificate',        'Coursera',        'Beginner',     'https://www.coursera.org/professional-certificates/google-ux-design'),
(4,  'Applied Data Science & Statistics with Python',    'Microsoft Learn', 'Intermediate', 'https://learn.microsoft.com/en-us/training/paths/data-science/'),
(5,  'Technical Writing for Software Engineers',         'Google Dev',      'Beginner',     'https://developers.google.com/tech-writing'),
(6,  'CompTIA Security+ & SOC Foundations',              'TryHackMe',       'Intermediate', 'https://tryhackme.com/path/outline/soclevel1'),
(6,  'OWASP Web Security Testing Guide',                 'OWASP',           'Advanced',     'https://owasp.org/www-project-web-security-testing-guide/'),
(7,  'Machine Learning Specialization',                  'Coursera',        'Intermediate', 'https://www.coursera.org/specializations/machine-learning-introduction'),
(8,  'Full Stack Open (TypeScript, React & Node.js)',    'University of Helsinki', 'Intermediate', 'https://fullstackopen.com/en/'),
(9,  'Querying Data with Transact-SQL (MS SQL Server)',  'Microsoft Learn', 'Beginner',     'https://learn.microsoft.com/en-us/training/paths/get-started-querying-with-transact-sql/'),
(9,  'Database Internals & Indexing Roadmap',            'roadmap.sh',      'Advanced',     'https://roadmap.sh/sql'),
(10, 'Microsoft Azure DevOps & Docker Containers',       'Microsoft Learn', 'Intermediate', 'https://learn.microsoft.com/en-us/training/paths/deploy-applications-with-azure-devops/'),
(10, 'Kubernetes & CI/CD Production Guide',              'freeCodeCamp',    'Advanced',     'https://www.freecodecamp.org/news/kubernetes-handbook/'),
(11, 'React Native & Mobile Architecture Bootcamp',      'freeCodeCamp',    'Intermediate', 'https://www.freecodecamp.org/news/react-native-handbook/'),
(12, 'Automated Testing with Playwright & Jest',         'Playwright Docs', 'Intermediate', 'https://playwright.dev/docs/intro');
GO

-- ============================================================================
-- Verification: Row Counts Across All 12 Tables (282 Total Rows)
-- ============================================================================
SELECT 'Departments'               AS TableName, COUNT(*) AS TotalRows FROM dbo.Departments
UNION ALL SELECT 'Students',                  COUNT(*) FROM dbo.Students
UNION ALL SELECT 'Courses',                   COUNT(*) FROM dbo.Courses
UNION ALL SELECT 'Student_Courses',           COUNT(*) FROM dbo.Student_Courses
UNION ALL SELECT 'Skills',                    COUNT(*) FROM dbo.Skills
UNION ALL SELECT 'Student_Skills',            COUNT(*) FROM dbo.Student_Skills
UNION ALL SELECT 'Technologies',              COUNT(*) FROM dbo.Technologies
UNION ALL SELECT 'Student_Technologies',      COUNT(*) FROM dbo.Student_Technologies
UNION ALL SELECT 'Career_Paths',              COUNT(*) FROM dbo.Career_Paths
UNION ALL SELECT 'Career_Skill_Requirements', COUNT(*) FROM dbo.Career_Skill_Requirements
UNION ALL SELECT 'Predictions',               COUNT(*) FROM dbo.Predictions
UNION ALL SELECT 'Learning_Resources',        COUNT(*) FROM dbo.Learning_Resources;
GO

-- ############################################################################
-- SECTION 3: ALL 50 T-SQL QUERIES - Q01 TO Q50 (from 03_queries.sql)
-- ############################################################################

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
