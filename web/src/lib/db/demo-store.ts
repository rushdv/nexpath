import type {
  CareerPath,
  CareerSkillRequirement,
  Course,
  Department,
  LearningResource,
  Prediction,
  Skill,
  Student,
  StudentCourse,
  StudentSkill,
  StudentTechnology,
  Technology,
} from "@/lib/types";

export interface DemoStore {
  departments: Department[];
  students: Student[];
  courses: Course[];
  studentCourses: StudentCourse[];
  skills: Skill[];
  studentSkills: StudentSkill[];
  technologies: Technology[];
  studentTechnologies: StudentTechnology[];
  careerPaths: CareerPath[];
  careerSkillRequirements: CareerSkillRequirement[];
  predictions: Prediction[];
  learningResources: LearningResource[];
  nextIds: {
    department: number;
    student: number;
    course: number;
    skill: number;
    technology: number;
    careerPath: number;
    prediction: number;
    learningResource: number;
  };
}

function daysAgo(days: number): string {
  return new Date(Date.now() - days * 86400 * 1000).toISOString();
}

function createInitialStore(): DemoStore {
  const now = new Date().toISOString();

  const departments: Department[] = [
    { dept_id: 1, dept_code: "CSE", dept_name: "Computer Science & Engineering", faculty_name: "Faculty of Science & Engineering" },
    { dept_id: 2, dept_code: "SWE", dept_name: "Software Engineering", faculty_name: "Faculty of Science & Engineering" },
    { dept_id: 3, dept_code: "DS", dept_name: "Data Science & Analytics", faculty_name: "Faculty of Science & Engineering" },
    { dept_id: 4, dept_code: "CS", dept_name: "Computer Science", faculty_name: "Faculty of Science & Engineering" },
    { dept_id: 5, dept_code: "EEE", dept_name: "Electrical & Electronic Engineering", faculty_name: "Faculty of Science & Engineering" },
    { dept_id: 6, dept_code: "IT", dept_name: "Information Technology", faculty_name: "Faculty of Science & Engineering" },
    { dept_id: 7, dept_code: "AI", dept_name: "Artificial Intelligence & Robotics", faculty_name: "Faculty of Science & Engineering" },
    { dept_id: 8, dept_code: "CYB", dept_name: "Cybersecurity & Digital Forensics", faculty_name: "Faculty of Science & Engineering" },
    { dept_id: 9, dept_code: "MIS", dept_name: "Management Information Systems", faculty_name: "Faculty of Business & Technology" },
    { dept_id: 10, dept_code: "BBA", dept_name: "Business Analytics & Administration", faculty_name: "Faculty of Business & Technology" },
  ];

  const STUDENT_HASH = "ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f"; // password123
  const ADMIN_HASH = "8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918"; // admin

  const students: Student[] = [
    { student_id: 1, student_code: "NUB-2024-001", full_name: "Shihab Shahriar", email: "shihab@nexpath.edu.bd", password_hash: STUDENT_HASH, cgpa: 3.88, semester: 7, dept_id: 1, role: "student", is_active: true, created_at: now },
    { student_id: 2, student_code: "NUB-2024-002", full_name: "Sajib Saha", email: "sajib@nexpath.edu.bd", password_hash: STUDENT_HASH, cgpa: 3.92, semester: 7, dept_id: 1, role: "student", is_active: true, created_at: now },
    { student_id: 3, student_code: "NUB-2024-003", full_name: "Abrar Mueed", email: "abrar@nexpath.edu.bd", password_hash: STUDENT_HASH, cgpa: 3.79, semester: 6, dept_id: 2, role: "student", is_active: true, created_at: now },
    { student_id: 4, student_code: "NUB-2024-004", full_name: "Nusrat Jahan", email: "nusrat@nexpath.edu.bd", password_hash: STUDENT_HASH, cgpa: 3.95, semester: 8, dept_id: 3, role: "student", is_active: true, created_at: now },
    { student_id: 5, student_code: "NUB-2024-005", full_name: "Tanvir Ahmed", email: "tanvir@nexpath.edu.bd", password_hash: STUDENT_HASH, cgpa: 3.45, semester: 6, dept_id: 8, role: "student", is_active: true, created_at: now },
    { student_id: 6, student_code: "NUB-2024-006", full_name: "Farhana Akter", email: "farhana@nexpath.edu.bd", password_hash: STUDENT_HASH, cgpa: 3.67, semester: 5, dept_id: 2, role: "student", is_active: true, created_at: now },
    { student_id: 7, student_code: "NUB-2024-007", full_name: "Mahmudul Hasan", email: "mahmud@nexpath.edu.bd", password_hash: STUDENT_HASH, cgpa: 3.32, semester: 7, dept_id: 6, role: "student", is_active: true, created_at: now },
    { student_id: 8, student_code: "NUB-2024-008", full_name: "Tasnim Tabassum", email: "tasnim@nexpath.edu.bd", password_hash: STUDENT_HASH, cgpa: 3.81, semester: 8, dept_id: 7, role: "student", is_active: true, created_at: now },
    { student_id: 9, student_code: "NUB-2024-009", full_name: "Rafiqul Islam", email: "rafiq@nexpath.edu.bd", password_hash: STUDENT_HASH, cgpa: 3.18, semester: 5, dept_id: 5, role: "student", is_active: true, created_at: now },
    { student_id: 10, student_code: "NUB-2024-010", full_name: "Samira Rahman", email: "samira@nexpath.edu.bd", password_hash: STUDENT_HASH, cgpa: 3.6, semester: 6, dept_id: 9, role: "student", is_active: true, created_at: now },
    { student_id: 11, student_code: "NUB-2024-011", full_name: "Mehedi Hasan", email: "mehedi@nexpath.edu.bd", password_hash: STUDENT_HASH, cgpa: 3.12, semester: 4, dept_id: 4, role: "student", is_active: true, created_at: now },
    { student_id: 12, student_code: "NUB-2024-012", full_name: "Zarin Tasnim", email: "zarin@nexpath.edu.bd", password_hash: STUDENT_HASH, cgpa: 3.54, semester: 4, dept_id: 10, role: "student", is_active: true, created_at: now },
    { student_id: 13, student_code: "NUB-2024-013", full_name: "Nabil Chowdhury", email: "nabil@nexpath.edu.bd", password_hash: STUDENT_HASH, cgpa: 2.85, semester: 5, dept_id: 1, role: "student", is_active: false, created_at: now },
    { student_id: 14, student_code: "ADM-2024-001", full_name: "Dr. Kamal Uddin", email: "kamal.admin@nexpath.edu.bd", password_hash: ADMIN_HASH, cgpa: 3.96, semester: 8, dept_id: 1, role: "admin", is_active: true, created_at: now },
    { student_id: 15, student_code: "ADM-2024-002", full_name: "Ayesha Siddika", email: "ayesha.admin@nexpath.edu.bd", password_hash: ADMIN_HASH, cgpa: 3.9, semester: 8, dept_id: 2, role: "admin", is_active: true, created_at: now },
  ];

  const courses: Course[] = [
    { course_id: 1, course_code: "CSE101", course_name: "Structured Programming in C", category: "Core Programming", credit_hours: 3 },
    { course_id: 2, course_code: "CSE201", course_name: "Data Structures & Algorithms", category: "Core Programming", credit_hours: 3 },
    { course_id: 3, course_code: "CSE301", course_name: "Database Management Systems", category: "Data & Storage", credit_hours: 3 },
    { course_id: 4, course_code: "CSE305", course_name: "Computer Networks & Protocols", category: "Infrastructure", credit_hours: 3 },
    { course_id: 5, course_code: "CSE310", course_name: "Operating Systems Architecture", category: "Systems", credit_hours: 3 },
    { course_id: 6, course_code: "CSE401", course_name: "Artificial Intelligence & ML", category: "AI & Data", credit_hours: 3 },
    { course_id: 7, course_code: "CSE405", course_name: "Modern Web Application Engineering", category: "Web Engineering", credit_hours: 3 },
    { course_id: 8, course_code: "CSE410", course_name: "Cybersecurity & Ethical Hacking", category: "Security", credit_hours: 3 },
    { course_id: 9, course_code: "CSE415", course_name: "Cloud Computing & DevOps", category: "Cloud & DevOps", credit_hours: 3 },
    { course_id: 10, course_code: "DS302", course_name: "Data Science & Statistical Modeling", category: "AI & Data", credit_hours: 3 },
    { course_id: 11, course_code: "SWE304", course_name: "Software Architecture & UI/UX Design", category: "Software Design", credit_hours: 3 },
    { course_id: 12, course_code: "CSE420", course_name: "Distributed Systems & Cloud Security", category: "Systems", credit_hours: 3 },
  ];

  const studentCourses: StudentCourse[] = [
    { student_id: 1, course_id: 1, grade: "A+", status: "Completed", completed_semester: 1 },
    { student_id: 1, course_id: 2, grade: "A+", status: "Completed", completed_semester: 3 },
    { student_id: 1, course_id: 3, grade: "A", status: "Completed", completed_semester: 5 },
    { student_id: 1, course_id: 7, grade: "A+", status: "Completed", completed_semester: 6 },
    { student_id: 1, course_id: 9, grade: null, status: "In Progress", completed_semester: null },
    { student_id: 2, course_id: 2, grade: "A+", status: "Completed", completed_semester: 3 },
    { student_id: 2, course_id: 3, grade: "A+", status: "Completed", completed_semester: 5 },
    { student_id: 2, course_id: 6, grade: "A+", status: "Completed", completed_semester: 6 },
    { student_id: 2, course_id: 10, grade: "A", status: "Completed", completed_semester: 6 },
    { student_id: 3, course_id: 3, grade: "A", status: "Completed", completed_semester: 4 },
    { student_id: 3, course_id: 7, grade: "A+", status: "Completed", completed_semester: 5 },
    { student_id: 3, course_id: 11, grade: "A", status: "Completed", completed_semester: 5 },
    { student_id: 4, course_id: 3, grade: "A+", status: "Completed", completed_semester: 4 },
    { student_id: 4, course_id: 6, grade: "A+", status: "Completed", completed_semester: 6 },
    { student_id: 4, course_id: 10, grade: "A+", status: "Completed", completed_semester: 7 },
    { student_id: 5, course_id: 4, grade: "A", status: "Completed", completed_semester: 4 },
    { student_id: 5, course_id: 5, grade: "B+", status: "Completed", completed_semester: 5 },
    { student_id: 5, course_id: 8, grade: "A+", status: "Completed", completed_semester: 6 },
    { student_id: 6, course_id: 7, grade: "A", status: "Completed", completed_semester: 4 },
    { student_id: 6, course_id: 11, grade: "A+", status: "Completed", completed_semester: 5 },
    { student_id: 7, course_id: 4, grade: "B+", status: "Completed", completed_semester: 5 },
    { student_id: 7, course_id: 9, grade: "A", status: "Completed", completed_semester: 6 },
    { student_id: 7, course_id: 12, grade: null, status: "In Progress", completed_semester: null },
    { student_id: 8, course_id: 6, grade: "A+", status: "Completed", completed_semester: 6 },
    { student_id: 8, course_id: 10, grade: "A", status: "Completed", completed_semester: 7 },
    { student_id: 9, course_id: 4, grade: "B", status: "Completed", completed_semester: 4 },
    { student_id: 9, course_id: 5, grade: "B+", status: "Completed", completed_semester: 5 },
    { student_id: 10, course_id: 3, grade: "A", status: "Completed", completed_semester: 5 },
    { student_id: 10, course_id: 11, grade: "A-", status: "Completed", completed_semester: 5 },
    { student_id: 11, course_id: 1, grade: "B+", status: "Completed", completed_semester: 2 },
  ];

  const skills: Skill[] = [
    { skill_id: 1, skill_name: "Programming & Algorithms", category: "Core Engineering", description: "Problem solving, OOP, data structures, and algorithmic complexity" },
    { skill_id: 2, skill_name: "Computer Networking", category: "Infrastructure", description: "TCP/IP, routing, DNS, HTTP, load balancing, and network diagnostics" },
    { skill_id: 3, skill_name: "UI/UX & System Design", category: "Design", description: "Wireframing, usability heuristics, responsive design, and component architecture" },
    { skill_id: 4, skill_name: "Data Analytics & Statistics", category: "Data", description: "Exploratory data analysis, probability, hypothesis testing, and BI visualization" },
    { skill_id: 5, skill_name: "Technical Communication", category: "Soft Skills", description: "Documentation, stakeholder alignment, presentations, and team leadership" },
    { skill_id: 6, skill_name: "Cybersecurity & Risk", category: "Security", description: "Threat modeling, vulnerability assessment, OWASP Top 10, and IAM" },
    { skill_id: 7, skill_name: "Machine Learning & AI", category: "AI & Data", description: "Supervised/unsupervised learning, neural networks, and model evaluation" },
    { skill_id: 8, skill_name: "Full-Stack Web Development", category: "Software", description: "Frontend/backend APIs, SSR, state management, and web security" },
    { skill_id: 9, skill_name: "Database Engineering & SQL", category: "Data", description: "Relational modeling, normalization, query optimization, and T-SQL/PostgreSQL" },
    { skill_id: 10, skill_name: "Cloud & DevOps Automation", category: "Infrastructure", description: "CI/CD pipelines, containerization, IaC, and cloud deployment" },
    { skill_id: 11, skill_name: "Mobile App Development", category: "Software", description: "Cross-platform/native mobile UI, offline storage, and REST/GraphQL integration" },
    { skill_id: 12, skill_name: "Software Testing & QA", category: "Quality", description: "Unit testing, integration suites, automated E2E testing, and bug triage" },
  ];

  const studentSkills: StudentSkill[] = [
    { student_id: 1, skill_id: 1, proficiency_score: 8.5, skill_level: "Advanced", assessed_at: now },
    { student_id: 1, skill_id: 2, proficiency_score: 5.5, skill_level: "Intermediate", assessed_at: now },
    { student_id: 1, skill_id: 3, proficiency_score: 6.5, skill_level: "Intermediate", assessed_at: now },
    { student_id: 1, skill_id: 8, proficiency_score: 8.8, skill_level: "Advanced", assessed_at: now },
    { student_id: 1, skill_id: 9, proficiency_score: 7.2, skill_level: "Intermediate", assessed_at: now },
    { student_id: 1, skill_id: 10, proficiency_score: 4.5, skill_level: "Intermediate", assessed_at: now },
    { student_id: 2, skill_id: 1, proficiency_score: 9.0, skill_level: "Advanced", assessed_at: now },
    { student_id: 2, skill_id: 4, proficiency_score: 8.75, skill_level: "Advanced", assessed_at: now },
    { student_id: 2, skill_id: 7, proficiency_score: 8.9, skill_level: "Advanced", assessed_at: now },
    { student_id: 2, skill_id: 9, proficiency_score: 6.8, skill_level: "Intermediate", assessed_at: now },
    { student_id: 2, skill_id: 5, proficiency_score: 5.0, skill_level: "Intermediate", assessed_at: now },
    { student_id: 3, skill_id: 1, proficiency_score: 7.6, skill_level: "Advanced", assessed_at: now },
    { student_id: 3, skill_id: 2, proficiency_score: 5.2, skill_level: "Intermediate", assessed_at: now },
    { student_id: 3, skill_id: 6, proficiency_score: 4.8, skill_level: "Intermediate", assessed_at: now },
    { student_id: 3, skill_id: 8, proficiency_score: 7.4, skill_level: "Intermediate", assessed_at: now },
    { student_id: 3, skill_id: 9, proficiency_score: 8.9, skill_level: "Advanced", assessed_at: now },
    { student_id: 4, skill_id: 1, proficiency_score: 7.2, skill_level: "Intermediate", assessed_at: now },
    { student_id: 4, skill_id: 4, proficiency_score: 9.4, skill_level: "Advanced", assessed_at: now },
    { student_id: 4, skill_id: 5, proficiency_score: 7.8, skill_level: "Advanced", assessed_at: now },
    { student_id: 4, skill_id: 7, proficiency_score: 8.2, skill_level: "Advanced", assessed_at: now },
    { student_id: 4, skill_id: 9, proficiency_score: 7.9, skill_level: "Advanced", assessed_at: now },
    { student_id: 5, skill_id: 1, proficiency_score: 6.0, skill_level: "Intermediate", assessed_at: now },
    { student_id: 5, skill_id: 2, proficiency_score: 7.8, skill_level: "Advanced", assessed_at: now },
    { student_id: 5, skill_id: 6, proficiency_score: 8.6, skill_level: "Advanced", assessed_at: now },
    { student_id: 5, skill_id: 10, proficiency_score: 4.2, skill_level: "Intermediate", assessed_at: now },
    { student_id: 6, skill_id: 1, proficiency_score: 6.2, skill_level: "Intermediate", assessed_at: now },
    { student_id: 6, skill_id: 3, proficiency_score: 8.9, skill_level: "Advanced", assessed_at: now },
    { student_id: 6, skill_id: 5, proficiency_score: 7.5, skill_level: "Advanced", assessed_at: now },
    { student_id: 6, skill_id: 8, proficiency_score: 7.8, skill_level: "Advanced", assessed_at: now },
    { student_id: 7, skill_id: 1, proficiency_score: 6.4, skill_level: "Intermediate", assessed_at: now },
    { student_id: 7, skill_id: 2, proficiency_score: 7.6, skill_level: "Advanced", assessed_at: now },
    { student_id: 7, skill_id: 6, proficiency_score: 5.5, skill_level: "Intermediate", assessed_at: now },
    { student_id: 7, skill_id: 10, proficiency_score: 8.1, skill_level: "Advanced", assessed_at: now },
    { student_id: 8, skill_id: 1, proficiency_score: 8.0, skill_level: "Advanced", assessed_at: now },
    { student_id: 8, skill_id: 4, proficiency_score: 8.3, skill_level: "Advanced", assessed_at: now },
    { student_id: 8, skill_id: 7, proficiency_score: 8.6, skill_level: "Advanced", assessed_at: now },
    { student_id: 9, skill_id: 1, proficiency_score: 5.8, skill_level: "Intermediate", assessed_at: now },
    { student_id: 9, skill_id: 2, proficiency_score: 7.4, skill_level: "Intermediate", assessed_at: now },
    { student_id: 9, skill_id: 6, proficiency_score: 4.6, skill_level: "Intermediate", assessed_at: now },
    { student_id: 10, skill_id: 3, proficiency_score: 6.8, skill_level: "Intermediate", assessed_at: now },
    { student_id: 10, skill_id: 4, proficiency_score: 7.4, skill_level: "Intermediate", assessed_at: now },
    { student_id: 10, skill_id: 5, proficiency_score: 8.7, skill_level: "Advanced", assessed_at: now },
    { student_id: 11, skill_id: 1, proficiency_score: 4.2, skill_level: "Beginner", assessed_at: now },
    { student_id: 11, skill_id: 8, proficiency_score: 3.8, skill_level: "Beginner", assessed_at: now },
    { student_id: 12, skill_id: 4, proficiency_score: 5.9, skill_level: "Intermediate", assessed_at: now },
  ];

  const technologies: Technology[] = [
    { tech_id: 1, tech_name: "Python", tech_type: "Language" },
    { tech_id: 2, tech_name: "TypeScript", tech_type: "Language" },
    { tech_id: 3, tech_name: "C / C++", tech_type: "Language" },
    { tech_id: 4, tech_name: "Java", tech_type: "Language" },
    { tech_id: 5, tech_name: "Go", tech_type: "Language" },
    { tech_id: 6, tech_name: "SQL", tech_type: "Database" },
    { tech_id: 7, tech_name: "Microsoft SQL Server", tech_type: "Database" },
    { tech_id: 8, tech_name: "MongoDB", tech_type: "Database" },
    { tech_id: 9, tech_name: "Next.js / React", tech_type: "Framework" },
    { tech_id: 10, tech_name: "Node.js / Express", tech_type: "Framework" },
    { tech_id: 11, tech_name: "PyTorch / TensorFlow", tech_type: "Framework" },
    { tech_id: 12, tech_name: "Docker", tech_type: "Tool" },
    { tech_id: 13, tech_name: "Git & GitHub", tech_type: "Tool" },
    { tech_id: 14, tech_name: "Linux Administration", tech_type: "Tool" },
    { tech_id: 15, tech_name: "Microsoft Azure", tech_type: "Cloud" },
  ];

  const studentTechnologies: StudentTechnology[] = [
    { student_id: 1, tech_id: 2, experience_level: "Proficient", years_used: 2.5 },
    { student_id: 1, tech_id: 3, experience_level: "Proficient", years_used: 2.0 },
    { student_id: 1, tech_id: 9, experience_level: "Proficient", years_used: 2.0 },
    { student_id: 1, tech_id: 10, experience_level: "Proficient", years_used: 2.0 },
    { student_id: 1, tech_id: 13, experience_level: "Proficient", years_used: 3.0 },
    { student_id: 2, tech_id: 1, experience_level: "Proficient", years_used: 3.0 },
    { student_id: 2, tech_id: 6, experience_level: "Intermediate", years_used: 1.5 },
    { student_id: 2, tech_id: 11, experience_level: "Proficient", years_used: 2.0 },
    { student_id: 2, tech_id: 13, experience_level: "Proficient", years_used: 2.5 },
    { student_id: 3, tech_id: 6, experience_level: "Proficient", years_used: 2.5 },
    { student_id: 3, tech_id: 7, experience_level: "Proficient", years_used: 2.0 },
    { student_id: 3, tech_id: 10, experience_level: "Intermediate", years_used: 1.5 },
    { student_id: 3, tech_id: 13, experience_level: "Proficient", years_used: 2.0 },
    { student_id: 4, tech_id: 1, experience_level: "Proficient", years_used: 3.0 },
    { student_id: 4, tech_id: 6, experience_level: "Proficient", years_used: 2.5 },
    { student_id: 4, tech_id: 7, experience_level: "Intermediate", years_used: 1.5 },
    { student_id: 4, tech_id: 11, experience_level: "Intermediate", years_used: 1.5 },
    { student_id: 5, tech_id: 1, experience_level: "Intermediate", years_used: 1.5 },
    { student_id: 5, tech_id: 14, experience_level: "Proficient", years_used: 2.5 },
    { student_id: 5, tech_id: 12, experience_level: "Basic", years_used: 0.5 },
    { student_id: 6, tech_id: 2, experience_level: "Intermediate", years_used: 1.5 },
    { student_id: 6, tech_id: 9, experience_level: "Proficient", years_used: 2.0 },
    { student_id: 6, tech_id: 13, experience_level: "Intermediate", years_used: 1.5 },
    { student_id: 7, tech_id: 12, experience_level: "Proficient", years_used: 2.0 },
    { student_id: 7, tech_id: 14, experience_level: "Proficient", years_used: 2.5 },
    { student_id: 7, tech_id: 15, experience_level: "Intermediate", years_used: 1.5 },
    { student_id: 8, tech_id: 1, experience_level: "Proficient", years_used: 2.5 },
    { student_id: 8, tech_id: 11, experience_level: "Proficient", years_used: 2.0 },
    { student_id: 9, tech_id: 3, experience_level: "Intermediate", years_used: 1.5 },
    { student_id: 9, tech_id: 14, experience_level: "Intermediate", years_used: 1.0 },
    { student_id: 10, tech_id: 6, experience_level: "Intermediate", years_used: 1.5 },
    { student_id: 10, tech_id: 7, experience_level: "Intermediate", years_used: 1.0 },
    { student_id: 11, tech_id: 3, experience_level: "Basic", years_used: 0.5 },
    { student_id: 11, tech_id: 13, experience_level: "Basic", years_used: 0.5 },
    { student_id: 12, tech_id: 6, experience_level: "Basic", years_used: 0.8 },
  ];

  const careerPaths: CareerPath[] = [
    { career_id: 1, career_name: "Software Engineer", domain: "Software Development", avg_salary_usd: 115000, demand_level: "Very High", description: "Designs, builds, and maintains scalable software applications and core systems" },
    { career_id: 2, career_name: "Full Stack Developer", domain: "Web Engineering", avg_salary_usd: 110000, demand_level: "Very High", description: "Builds end-to-end web apps across frontend UI, backend APIs, and databases" },
    { career_id: 3, career_name: "Frontend Engineer", domain: "Web Engineering", avg_salary_usd: 102000, demand_level: "High", description: "Specializes in accessible, performant UI engineering with TypeScript and React" },
    { career_id: 4, career_name: "Backend Engineer", domain: "Software Development", avg_salary_usd: 118000, demand_level: "Very High", description: "Architects high-throughput APIs, business logic, authentication, and data layers" },
    { career_id: 5, career_name: "Mobile App Developer", domain: "Mobile Engineering", avg_salary_usd: 105000, demand_level: "High", description: "Develops native and cross-platform iOS/Android mobile experiences" },
    { career_id: 6, career_name: "AI / Machine Learning Engineer", domain: "AI & Data Science", avg_salary_usd: 138000, demand_level: "Very High", description: "Builds, trains, and deploys production ML models and intelligent systems" },
    { career_id: 7, career_name: "Data Scientist", domain: "AI & Data Science", avg_salary_usd: 128000, demand_level: "Very High", description: "Extracts actionable insights through statistical modeling and predictive analytics" },
    { career_id: 8, career_name: "Data Engineer", domain: "Data Engineering", avg_salary_usd: 125000, demand_level: "Very High", description: "Designs ETL/ELT pipelines, data warehouses, and reliable analytical storage" },
    { career_id: 9, career_name: "Database Administrator (DBA)", domain: "Data Engineering", avg_salary_usd: 104000, demand_level: "High", description: "Manages relational database performance, security, backups, and high availability" },
    { career_id: 10, career_name: "Cybersecurity Analyst / SOC", domain: "Cybersecurity", avg_salary_usd: 108000, demand_level: "Very High", description: "Monitors threats, investigates incidents, and hardens enterprise infrastructure" },
    { career_id: 11, career_name: "Penetration Tester / Ethical Hacker", domain: "Cybersecurity", avg_salary_usd: 116000, demand_level: "High", description: "Conducts authorized security assessments to uncover and remediate vulnerabilities" },
    { career_id: 12, career_name: "Cloud Solutions Architect", domain: "Cloud & DevOps", avg_salary_usd: 142000, demand_level: "Very High", description: "Designs resilient, cost-effective cloud infrastructure across Azure/AWS/GCP" },
    { career_id: 13, career_name: "DevOps Engineer", domain: "Cloud & DevOps", avg_salary_usd: 124000, demand_level: "Very High", description: "Automates CI/CD pipelines, container orchestration, and observability" },
    { career_id: 14, career_name: "UI/UX & Product Designer", domain: "Design & Product", avg_salary_usd: 98000, demand_level: "High", description: "Crafts user research, prototypes, design systems, and intuitive product flows" },
    { career_id: 15, career_name: "Technical Product Manager", domain: "Design & Product", avg_salary_usd: 132000, demand_level: "High", description: "Aligns engineering execution, analytics, and user needs into product strategy" },
  ];

  const careerSkillRequirements: CareerSkillRequirement[] = [
    { career_id: 1, skill_id: 1, required_score: 8.0, weight: 0.5 },
    { career_id: 1, skill_id: 9, required_score: 6.5, weight: 0.25 },
    { career_id: 1, skill_id: 12, required_score: 6.0, weight: 0.25 },
    { career_id: 2, skill_id: 8, required_score: 8.0, weight: 0.45 },
    { career_id: 2, skill_id: 9, required_score: 7.5, weight: 0.3 },
    { career_id: 2, skill_id: 10, required_score: 6.0, weight: 0.25 },
    { career_id: 3, skill_id: 3, required_score: 7.5, weight: 0.4 },
    { career_id: 3, skill_id: 8, required_score: 8.0, weight: 0.45 },
    { career_id: 3, skill_id: 5, required_score: 6.0, weight: 0.15 },
    { career_id: 4, skill_id: 1, required_score: 7.5, weight: 0.35 },
    { career_id: 4, skill_id: 9, required_score: 8.5, weight: 0.4 },
    { career_id: 4, skill_id: 6, required_score: 6.5, weight: 0.25 },
    { career_id: 5, skill_id: 11, required_score: 8.0, weight: 0.5 },
    { career_id: 5, skill_id: 3, required_score: 6.5, weight: 0.25 },
    { career_id: 5, skill_id: 1, required_score: 7.0, weight: 0.25 },
    { career_id: 6, skill_id: 7, required_score: 8.5, weight: 0.45 },
    { career_id: 6, skill_id: 1, required_score: 8.0, weight: 0.3 },
    { career_id: 6, skill_id: 4, required_score: 8.0, weight: 0.25 },
    { career_id: 7, skill_id: 4, required_score: 8.5, weight: 0.45 },
    { career_id: 7, skill_id: 7, required_score: 8.0, weight: 0.35 },
    { career_id: 7, skill_id: 9, required_score: 7.0, weight: 0.2 },
    { career_id: 8, skill_id: 9, required_score: 8.5, weight: 0.45 },
    { career_id: 8, skill_id: 4, required_score: 7.5, weight: 0.3 },
    { career_id: 8, skill_id: 10, required_score: 7.0, weight: 0.25 },
    { career_id: 9, skill_id: 9, required_score: 9.0, weight: 0.5 },
    { career_id: 9, skill_id: 6, required_score: 7.0, weight: 0.3 },
    { career_id: 9, skill_id: 2, required_score: 6.0, weight: 0.2 },
    { career_id: 10, skill_id: 6, required_score: 8.5, weight: 0.5 },
    { career_id: 10, skill_id: 2, required_score: 7.5, weight: 0.3 },
    { career_id: 10, skill_id: 10, required_score: 6.0, weight: 0.2 },
    { career_id: 11, skill_id: 6, required_score: 9.0, weight: 0.5 },
    { career_id: 11, skill_id: 2, required_score: 8.0, weight: 0.3 },
    { career_id: 11, skill_id: 1, required_score: 6.5, weight: 0.2 },
    { career_id: 12, skill_id: 10, required_score: 8.5, weight: 0.45 },
    { career_id: 12, skill_id: 2, required_score: 7.5, weight: 0.3 },
    { career_id: 12, skill_id: 6, required_score: 7.0, weight: 0.25 },
    { career_id: 13, skill_id: 10, required_score: 8.5, weight: 0.5 },
    { career_id: 13, skill_id: 2, required_score: 7.0, weight: 0.25 },
    { career_id: 13, skill_id: 1, required_score: 6.5, weight: 0.25 },
    { career_id: 14, skill_id: 3, required_score: 8.5, weight: 0.55 },
    { career_id: 14, skill_id: 5, required_score: 7.5, weight: 0.25 },
    { career_id: 14, skill_id: 8, required_score: 6.0, weight: 0.2 },
    { career_id: 15, skill_id: 5, required_score: 8.5, weight: 0.45 },
    { career_id: 15, skill_id: 4, required_score: 7.0, weight: 0.3 },
    { career_id: 15, skill_id: 3, required_score: 6.5, weight: 0.25 },
  ];

  const predictions: Prediction[] = [
    { prediction_id: 1, student_id: 1, career_id: 2, match_score: 91.5, ai_summary: "Strong Full-Stack web and algorithmic foundation; improve Cloud & DevOps automation to reach senior readiness.", predicted_at: daysAgo(20) },
    { prediction_id: 2, student_id: 1, career_id: 1, match_score: 86.25, ai_summary: "Solid core engineering and SQL proficiency; add formal automated testing skills.", predicted_at: daysAgo(5) },
    { prediction_id: 3, student_id: 2, career_id: 6, match_score: 94.8, ai_summary: "Exceptional match for AI/ML Engineering driven by top scores in Algorithms, Analytics, and Machine Learning.", predicted_at: daysAgo(18) },
    { prediction_id: 4, student_id: 2, career_id: 7, match_score: 88.4, ai_summary: "Very strong secondary fit for Data Science; strengthening SQL querying will boost pipeline efficiency.", predicted_at: daysAgo(4) },
    { prediction_id: 5, student_id: 3, career_id: 4, match_score: 87.6, ai_summary: "High Database Engineering and Backend aptitude; deepen Cybersecurity fundamentals for production APIs.", predicted_at: daysAgo(15) },
    { prediction_id: 6, student_id: 3, career_id: 9, match_score: 89.1, ai_summary: "Standout relational database modeling and SQL mastery aligns closely with DBA leadership.", predicted_at: daysAgo(2) },
    { prediction_id: 7, student_id: 4, career_id: 7, match_score: 93.4, ai_summary: "Elite Data Analytics and ML profile makes Data Scientist the premier career recommendation.", predicted_at: daysAgo(12) },
    { prediction_id: 8, student_id: 4, career_id: 8, match_score: 84.7, ai_summary: "Strong SQL and analytical background; gain Docker/Cloud automation for Data Engineering roles.", predicted_at: daysAgo(3) },
    { prediction_id: 9, student_id: 5, career_id: 10, match_score: 89.9, ai_summary: "High Networking and Cybersecurity scores fit SOC Analyst; build Cloud & DevOps scripting fluency.", predicted_at: daysAgo(10) },
    { prediction_id: 10, student_id: 6, career_id: 14, match_score: 90.2, ai_summary: "Strong UI/UX Design and Communication skills align cleanly with Product Designer track.", predicted_at: daysAgo(9) },
    { prediction_id: 11, student_id: 6, career_id: 3, match_score: 85.8, ai_summary: "Balanced React/TypeScript frontend skill set supports Frontend Engineer transition.", predicted_at: daysAgo(1) },
    { prediction_id: 12, student_id: 7, career_id: 13, match_score: 88.1, ai_summary: "Hands-on Docker, Linux, and Azure experience makes DevOps Engineer an ideal match.", predicted_at: daysAgo(8) },
    { prediction_id: 13, student_id: 8, career_id: 6, match_score: 90.5, ai_summary: "Strong PyTorch/ML foundation and high analytics aptitude match AI/ML Engineer requirements.", predicted_at: daysAgo(7) },
    { prediction_id: 14, student_id: 9, career_id: 10, match_score: 74.2, ai_summary: "Good networking baseline; complete dedicated Cybersecurity & Cloud coursework to close skill gaps.", predicted_at: daysAgo(6) },
    { prediction_id: 15, student_id: 10, career_id: 15, match_score: 86.9, ai_summary: "High Technical Communication and Data Analytics skills fit Technical Product Management.", predicted_at: daysAgo(5) },
  ];

  const learningResources: LearningResource[] = [
    { resource_id: 1, skill_id: 1, title: "Algorithms Specialization", platform: "Coursera", difficulty: "Intermediate", resource_url: "https://www.coursera.org/specializations/algorithms" },
    { resource_id: 2, skill_id: 2, title: "Computer Networking: A Top-Down Approach Lab", platform: "MIT OCW", difficulty: "Intermediate", resource_url: "https://ocw.mit.edu/courses/electrical-engineering-and-computer-science/" },
    { resource_id: 3, skill_id: 3, title: "Google UX Design Professional Certificate", platform: "Coursera", difficulty: "Beginner", resource_url: "https://www.coursera.org/professional-certificates/google-ux-design" },
    { resource_id: 4, skill_id: 4, title: "Applied Data Science & Statistics with Python", platform: "Microsoft Learn", difficulty: "Intermediate", resource_url: "https://learn.microsoft.com/en-us/training/paths/data-science/" },
    { resource_id: 5, skill_id: 5, title: "Technical Writing for Software Engineers", platform: "Google Dev", difficulty: "Beginner", resource_url: "https://developers.google.com/tech-writing" },
    { resource_id: 6, skill_id: 6, title: "CompTIA Security+ & SOC Foundations", platform: "TryHackMe", difficulty: "Intermediate", resource_url: "https://tryhackme.com/path/outline/soclevel1" },
    { resource_id: 7, skill_id: 6, title: "OWASP Web Security Testing Guide", platform: "OWASP", difficulty: "Advanced", resource_url: "https://owasp.org/www-project-web-security-testing-guide/" },
    { resource_id: 8, skill_id: 7, title: "Machine Learning Specialization", platform: "Coursera", difficulty: "Intermediate", resource_url: "https://www.coursera.org/specializations/machine-learning-introduction" },
    { resource_id: 9, skill_id: 8, title: "Full Stack Open (TypeScript, React & Node.js)", platform: "University of Helsinki", difficulty: "Intermediate", resource_url: "https://fullstackopen.com/en/" },
    { resource_id: 10, skill_id: 9, title: "Querying Data with Transact-SQL (MS SQL Server)", platform: "Microsoft Learn", difficulty: "Beginner", resource_url: "https://learn.microsoft.com/en-us/training/paths/get-started-querying-with-transact-sql/" },
    { resource_id: 11, skill_id: 9, title: "Database Internals & Indexing Roadmap", platform: "roadmap.sh", difficulty: "Advanced", resource_url: "https://roadmap.sh/sql" },
    { resource_id: 12, skill_id: 10, title: "Microsoft Azure DevOps & Docker Containers", platform: "Microsoft Learn", difficulty: "Intermediate", resource_url: "https://learn.microsoft.com/en-us/training/paths/deploy-applications-with-azure-devops/" },
    { resource_id: 13, skill_id: 10, title: "Kubernetes & CI/CD Production Guide", platform: "freeCodeCamp", difficulty: "Advanced", resource_url: "https://www.freecodecamp.org/news/kubernetes-handbook/" },
    { resource_id: 14, skill_id: 11, title: "React Native & Mobile Architecture Bootcamp", platform: "freeCodeCamp", difficulty: "Intermediate", resource_url: "https://www.freecodecamp.org/news/react-native-handbook/" },
    { resource_id: 15, skill_id: 12, title: "Automated Testing with Playwright & Jest", platform: "Playwright Docs", difficulty: "Intermediate", resource_url: "https://playwright.dev/docs/intro" },
  ];

  return {
    departments,
    students,
    courses,
    studentCourses,
    skills,
    studentSkills,
    technologies,
    studentTechnologies,
    careerPaths,
    careerSkillRequirements,
    predictions,
    learningResources,
    nextIds: {
      department: 11,
      student: 16,
      course: 13,
      skill: 13,
      technology: 16,
      careerPath: 16,
      prediction: 16,
      learningResource: 16,
    },
  };
}

const globalForDemo = globalThis as unknown as {
  __nexpathDemoStore?: DemoStore;
};

export function getDemoStore(): DemoStore {
  if (!globalForDemo.__nexpathDemoStore) {
    globalForDemo.__nexpathDemoStore = createInitialStore();
  }
  return globalForDemo.__nexpathDemoStore;
}
