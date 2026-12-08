-- ============================================================================
-- NexPath — An AI-Inspired Career Path Prediction System (v3.0)
-- File: database/02_seed_data.sql
-- Target DBMS: Microsoft SQL Server 2022 (T-SQL / SSMS)
-- Description: Populates all 12 tables with realistic, consistent sample data
--              (10 to 45 rows per table) in parent-before-child order.
-- ============================================================================

USE NexPathDB;
GO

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
('NUB-2024-004', 'Nusrat Jahan Mim',     'nusrat@nexpath.edu.bd',   'ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f', 3.95, 8, 3, 'student', 1),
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
