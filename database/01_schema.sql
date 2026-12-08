-- ============================================================================
-- NexPath — An AI-Inspired Career Path Prediction System (v3.0)
-- File: database/01_schema.sql
-- Target DBMS: Microsoft SQL Server 2022 (T-SQL / SSMS)
-- Description: Creates NexPathDB with 12 normalized (3NF) tables,
--              constraints, foreign keys, and non-clustered indexes.
-- ============================================================================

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
