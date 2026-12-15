import { generateCareerSummary } from "@/lib/ai-summary";
import { getDemoStore } from "@/lib/db/demo-store";
import { getDbStatusSnapshot, sql, tryGetPool } from "@/lib/db/mssql";
import type {
  AdminAnalyticsPayload,
  CareerPath,
  CareerSkillRequirementDetail,
  CareerWithRequirements,
  Course,
  CourseStatus,
  DbStatus,
  DemandLevel,
  Department,
  DepartmentCareerStat,
  DifficultyLevel,
  ExperienceLevel,
  LearningResourceDetail,
  LiveCareerMatch,
  PredictionDetail,
  PublicStudent,
  RoadmapPayload,
  Skill,
  SkillGapRow,
  SkillLevel,
  Student,
  StudentCourseDetail,
  StudentDashboardPayload,
  StudentDashboardRow,
  StudentSkillDetail,
  StudentTechnologyDetail,
  TableRowCount,
  TechType,
  Technology,
  UserRole,
} from "@/lib/types";
import { deriveSkillLevel, getAcademicTier, getConfidenceBand } from "@/lib/utils";
import type { ConnectionPool } from "mssql";

export class RepositoryError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

function toIso(val: unknown): string {
  if (val instanceof Date) return val.toISOString();
  if (typeof val === "string") return val;
  return new Date().toISOString();
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function computeMatchFromMaps(
  career: CareerPath,
  reqs: CareerSkillRequirementDetail[],
  skillScoreMap: Map<number, number>
): LiveCareerMatch {
  let weightedSum = 0;
  let totalWeight = 0;
  let metCount = 0;

  const requirements = reqs.map((req) => {
    const current = skillScoreMap.get(req.skill_id) ?? 0;
    const required = Number(req.required_score);
    const weight = Number(req.weight);
    const ratio = current >= required ? 1.0 : current / required;
    weightedSum += ratio * weight;
    totalWeight += weight;

    const gap = current >= required ? 0 : round2(required - current);
    const status: "Requirement Met" | "Gap Detected" =
      current >= required ? "Requirement Met" : "Gap Detected";
    if (status === "Requirement Met") metCount += 1;

    return {
      skill_id: req.skill_id,
      skill_name: req.skill_name,
      current_score: round2(current),
      required_score: round2(required),
      weight: round2(weight),
      skill_gap: gap,
      gap_status: status,
    };
  });

  const computedMatchPct =
    totalWeight > 0 ? round2((weightedSum / totalWeight) * 100) : 0;

  return {
    career_id: career.career_id,
    career_name: career.career_name,
    domain: career.domain,
    avg_salary_usd: Number(career.avg_salary_usd),
    demand_level: career.demand_level,
    description: career.description,
    computed_match_pct: computedMatchPct,
    met_count: metCount,
    total_req_count: requirements.length,
    requirements,
  };
}

async function getDbContext(): Promise<{
  pool: ConnectionPool | null;
  dbStatus: DbStatus;
}> {
  const pool = await tryGetPool();
  return {
    pool,
    dbStatus: getDbStatusSnapshot(Boolean(pool)),
  };
}

export async function getHealthStatus(): Promise<{
  dbStatus: DbStatus;
  tableCounts: TableRowCount[];
}> {
  const { pool, dbStatus } = await getDbContext();
  if (pool) {
    try {
      const counts = await fetchTableCountsMssql(pool);
      return { dbStatus, tableCounts: counts };
    } catch {
      // Fall back to demo counts if schema is not initialized yet
    }
  }

  const store = getDemoStore();
  return {
    dbStatus,
    tableCounts: [
      { table_name: "Departments", total_rows: store.departments.length, module: "Module 1: Student & Academic" },
      { table_name: "Students", total_rows: store.students.length, module: "Module 1: Student & Academic" },
      { table_name: "Courses", total_rows: store.courses.length, module: "Module 1: Student & Academic" },
      { table_name: "Student_Courses", total_rows: store.studentCourses.length, module: "Module 1: Student & Academic" },
      { table_name: "Skills", total_rows: store.skills.length, module: "Module 2: Skills & Tech Stack" },
      { table_name: "Student_Skills", total_rows: store.studentSkills.length, module: "Module 2: Skills & Tech Stack" },
      { table_name: "Technologies", total_rows: store.technologies.length, module: "Module 2: Skills & Tech Stack" },
      { table_name: "Student_Technologies", total_rows: store.studentTechnologies.length, module: "Module 2: Skills & Tech Stack" },
      { table_name: "Career_Paths", total_rows: store.careerPaths.length, module: "Module 3: Careers & Roadmaps" },
      { table_name: "Career_Skill_Requirements", total_rows: store.careerSkillRequirements.length, module: "Module 3: Careers & Roadmaps" },
      { table_name: "Predictions", total_rows: store.predictions.length, module: "Module 3: Careers & Roadmaps" },
      { table_name: "Learning_Resources", total_rows: store.learningResources.length, module: "Module 3: Careers & Roadmaps" },
    ],
  };
}

async function fetchTableCountsMssql(pool: ConnectionPool): Promise<TableRowCount[]> {
  const result = await pool.request().query(`
    SELECT 'Departments' AS table_name, COUNT(*) AS total_rows, 'Module 1: Student & Academic' AS module FROM dbo.Departments
    UNION ALL SELECT 'Students', COUNT(*), 'Module 1: Student & Academic' FROM dbo.Students
    UNION ALL SELECT 'Courses', COUNT(*), 'Module 1: Student & Academic' FROM dbo.Courses
    UNION ALL SELECT 'Student_Courses', COUNT(*), 'Module 1: Student & Academic' FROM dbo.Student_Courses
    UNION ALL SELECT 'Skills', COUNT(*), 'Module 2: Skills & Tech Stack' FROM dbo.Skills
    UNION ALL SELECT 'Student_Skills', COUNT(*), 'Module 2: Skills & Tech Stack' FROM dbo.Student_Skills
    UNION ALL SELECT 'Technologies', COUNT(*), 'Module 2: Skills & Tech Stack' FROM dbo.Technologies
    UNION ALL SELECT 'Student_Technologies', COUNT(*), 'Module 2: Skills & Tech Stack' FROM dbo.Student_Technologies
    UNION ALL SELECT 'Career_Paths', COUNT(*), 'Module 3: Careers & Roadmaps' FROM dbo.Career_Paths
    UNION ALL SELECT 'Career_Skill_Requirements', COUNT(*), 'Module 3: Careers & Roadmaps' FROM dbo.Career_Skill_Requirements
    UNION ALL SELECT 'Predictions', COUNT(*), 'Module 3: Careers & Roadmaps' FROM dbo.Predictions
    UNION ALL SELECT 'Learning_Resources', COUNT(*), 'Module 3: Careers & Roadmaps' FROM dbo.Learning_Resources
  `);
  return result.recordset.map((r) => ({
    table_name: String(r.table_name),
    total_rows: Number(r.total_rows),
    module: String(r.module),
  }));
}

export async function getCatalog(): Promise<{
  departments: Department[];
  courses: Course[];
  skills: Skill[];
  technologies: Technology[];
}> {
  const { pool } = await getDbContext();
  if (pool) {
    const [d, c, s, t] = await Promise.all([
      pool.request().query("SELECT dept_id, dept_code, dept_name, faculty_name FROM dbo.Departments ORDER BY dept_id"),
      pool.request().query("SELECT course_id, course_code, course_name, category, credit_hours FROM dbo.Courses ORDER BY course_code"),
      pool.request().query("SELECT skill_id, skill_name, category, description FROM dbo.Skills ORDER BY skill_id"),
      pool.request().query("SELECT tech_id, tech_name, tech_type FROM dbo.Technologies ORDER BY tech_type, tech_name"),
    ]);
    return {
      departments: d.recordset,
      courses: c.recordset,
      skills: s.recordset,
      technologies: t.recordset,
    };
  }

  const store = getDemoStore();
  return {
    departments: [...store.departments],
    courses: [...store.courses].sort((a, b) => a.course_code.localeCompare(b.course_code)),
    skills: [...store.skills],
    technologies: [...store.technologies].sort((a, b) =>
      a.tech_type.localeCompare(b.tech_type) || a.tech_name.localeCompare(b.tech_name)
    ),
  };
}

export async function getStudentByEmail(email: string): Promise<Student | null> {
  const normalized = email.trim().toLowerCase();
  const { pool } = await getDbContext();
  if (pool) {
    const res = await pool
      .request()
      .input("email", sql.NVarChar(120), normalized)
      .query(
        `SELECT student_id, student_code, full_name, email, password_hash, cgpa, semester, dept_id, role, is_active, created_at
         FROM dbo.Students WHERE LOWER(email) = @email`
      );
    const r = res.recordset[0];
    if (!r) return null;
    return {
      student_id: Number(r.student_id),
      student_code: String(r.student_code),
      full_name: String(r.full_name),
      email: String(r.email),
      password_hash: String(r.password_hash),
      cgpa: Number(r.cgpa),
      semester: Number(r.semester),
      dept_id: Number(r.dept_id),
      role: r.role as UserRole,
      is_active: Boolean(r.is_active),
      created_at: toIso(r.created_at),
    };
  }

  const store = getDemoStore();
  const found = store.students.find((s) => s.email.toLowerCase() === normalized);
  return found ? { ...found } : null;
}

export async function getPublicStudentById(
  studentId: number
): Promise<PublicStudent | null> {
  const { pool } = await getDbContext();
  if (pool) {
    const res = await pool
      .request()
      .input("student_id", sql.Int, studentId)
      .query(
        `SELECT s.student_id, s.student_code, s.full_name, s.email, s.cgpa, s.semester, s.dept_id, s.role, s.is_active, s.created_at,
                d.dept_code, d.dept_name, d.faculty_name
         FROM dbo.Students s
         INNER JOIN dbo.Departments d ON s.dept_id = d.dept_id
         WHERE s.student_id = @student_id`
      );
    const r = res.recordset[0];
    if (!r) return null;
    return {
      student_id: Number(r.student_id),
      student_code: String(r.student_code),
      full_name: String(r.full_name),
      email: String(r.email),
      cgpa: Number(r.cgpa),
      semester: Number(r.semester),
      dept_id: Number(r.dept_id),
      role: r.role as UserRole,
      is_active: Boolean(r.is_active),
      created_at: toIso(r.created_at),
      dept_code: String(r.dept_code),
      dept_name: String(r.dept_name),
      faculty_name: String(r.faculty_name),
    };
  }

  const store = getDemoStore();
  const s = store.students.find((st) => st.student_id === studentId);
  if (!s) return null;
  const d = store.departments.find((dp) => dp.dept_id === s.dept_id);
  return {
    student_id: s.student_id,
    student_code: s.student_code,
    full_name: s.full_name,
    email: s.email,
    cgpa: s.cgpa,
    semester: s.semester,
    dept_id: s.dept_id,
    role: s.role,
    is_active: s.is_active,
    created_at: s.created_at,
    dept_code: d?.dept_code ?? "CSE",
    dept_name: d?.dept_name ?? "Computer Science & Engineering",
    faculty_name: d?.faculty_name ?? "Faculty of Science & Engineering",
  };
}

export async function registerStudent(input: {
  student_code: string;
  full_name: string;
  email: string;
  password_hash: string;
  cgpa: number;
  semester: number;
  dept_id: number;
}): Promise<PublicStudent> {
  const { pool } = await getDbContext();
  if (pool) {
    const dup = await pool
      .request()
      .input("email", sql.NVarChar(120), input.email.trim().toLowerCase())
      .input("student_code", sql.NVarChar(20), input.student_code.trim())
      .query(
        "SELECT student_id FROM dbo.Students WHERE LOWER(email) = @email OR student_code = @student_code"
      );
    if (dup.recordset.length > 0) {
      throw new RepositoryError("Student code or email already exists.", 409);
    }

    const ins = await pool
      .request()
      .input("student_code", sql.NVarChar(20), input.student_code.trim())
      .input("full_name", sql.NVarChar(100), input.full_name.trim())
      .input("email", sql.NVarChar(120), input.email.trim().toLowerCase())
      .input("password_hash", sql.NVarChar(255), input.password_hash)
      .input("cgpa", sql.Decimal(3, 2), input.cgpa)
      .input("semester", sql.Int, input.semester)
      .input("dept_id", sql.Int, input.dept_id)
      .query(
        `INSERT INTO dbo.Students (student_code, full_name, email, password_hash, cgpa, semester, dept_id, role, is_active)
         OUTPUT INSERTED.student_id
         VALUES (@student_code, @full_name, @email, @password_hash, @cgpa, @semester, @dept_id, 'student', 1)`
      );
    const newId = Number(ins.recordset[0].student_id);
    const created = await getPublicStudentById(newId);
    if (!created) throw new RepositoryError("Failed to retrieve created student.", 500);
    return created;
  }

  const store = getDemoStore();
  const normalizedEmail = input.email.trim().toLowerCase();
  const normalizedCode = input.student_code.trim();
  if (
    store.students.some(
      (s) => s.email.toLowerCase() === normalizedEmail || s.student_code === normalizedCode
    )
  ) {
    throw new RepositoryError("Student code or email already exists.", 409);
  }
  if (!store.departments.some((d) => d.dept_id === input.dept_id)) {
    throw new RepositoryError("Selected department does not exist.", 400);
  }

  const newStudent: Student = {
    student_id: store.nextIds.student++,
    student_code: normalizedCode,
    full_name: input.full_name.trim(),
    email: normalizedEmail,
    password_hash: input.password_hash,
    cgpa: round2(input.cgpa),
    semester: input.semester,
    dept_id: input.dept_id,
    role: "student",
    is_active: true,
    created_at: new Date().toISOString(),
  };
  store.students.push(newStudent);
  const pub = await getPublicStudentById(newStudent.student_id);
  if (!pub) throw new RepositoryError("Failed to create student.", 500);
  return pub;
}

export async function updateStudentProfile(
  studentId: number,
  input: { full_name: string; cgpa: number; semester: number; dept_id: number }
): Promise<PublicStudent> {
  const { pool } = await getDbContext();
  if (pool) {
    await pool
      .request()
      .input("student_id", sql.Int, studentId)
      .input("full_name", sql.NVarChar(100), input.full_name.trim())
      .input("cgpa", sql.Decimal(3, 2), input.cgpa)
      .input("semester", sql.Int, input.semester)
      .input("dept_id", sql.Int, input.dept_id)
      .query(
        `UPDATE dbo.Students
         SET full_name = @full_name, cgpa = @cgpa, semester = @semester, dept_id = @dept_id
         WHERE student_id = @student_id`
      );
    const updated = await getPublicStudentById(studentId);
    if (!updated) throw new RepositoryError("Student not found.", 404);
    return updated;
  }

  const store = getDemoStore();
  const student = store.students.find((s) => s.student_id === studentId);
  if (!student) throw new RepositoryError("Student not found.", 404);
  if (!store.departments.some((d) => d.dept_id === input.dept_id)) {
    throw new RepositoryError("Department not found.", 400);
  }
  student.full_name = input.full_name.trim();
  student.cgpa = round2(input.cgpa);
  student.semester = input.semester;
  student.dept_id = input.dept_id;
  const updated = await getPublicStudentById(studentId);
  if (!updated) throw new RepositoryError("Student not found.", 404);
  return updated;
}

export async function getStudentCourses(
  studentId: number
): Promise<StudentCourseDetail[]> {
  const { pool } = await getDbContext();
  if (pool) {
    const res = await pool
      .request()
      .input("student_id", sql.Int, studentId)
      .query(
        `SELECT sc.student_id, sc.course_id, sc.grade, sc.status, sc.completed_semester,
                c.course_code, c.course_name, c.category, c.credit_hours
         FROM dbo.Student_Courses sc
         INNER JOIN dbo.Courses c ON sc.course_id = c.course_id
         WHERE sc.student_id = @student_id
         ORDER BY c.course_code`
      );
    return res.recordset.map((r) => ({
      student_id: Number(r.student_id),
      course_id: Number(r.course_id),
      grade: r.grade ? String(r.grade) : null,
      status: r.status as CourseStatus,
      completed_semester: r.completed_semester !== null ? Number(r.completed_semester) : null,
      course_code: String(r.course_code),
      course_name: String(r.course_name),
      category: String(r.category),
      credit_hours: Number(r.credit_hours),
    }));
  }

  const store = getDemoStore();
  return store.studentCourses
    .filter((sc) => sc.student_id === studentId)
    .map((sc) => {
      const c = store.courses.find((co) => co.course_id === sc.course_id)!;
      return {
        ...sc,
        course_code: c.course_code,
        course_name: c.course_name,
        category: c.category,
        credit_hours: c.credit_hours,
      };
    })
    .sort((a, b) => a.course_code.localeCompare(b.course_code));
}

export async function upsertStudentCourse(
  studentId: number,
  input: {
    course_id: number;
    status: CourseStatus;
    grade: string | null;
    completed_semester: number | null;
  }
): Promise<void> {
  const grade = input.status === "In Progress" ? null : input.grade || null;
  const completedSemester =
    input.status === "In Progress" ? null : input.completed_semester ?? null;

  const { pool } = await getDbContext();
  if (pool) {
    await pool
      .request()
      .input("student_id", sql.Int, studentId)
      .input("course_id", sql.Int, input.course_id)
      .input("grade", sql.NVarChar(5), grade)
      .input("status", sql.NVarChar(20), input.status)
      .input("completed_semester", sql.Int, completedSemester)
      .query(
        `MERGE dbo.Student_Courses AS target
         USING (SELECT @student_id AS student_id, @course_id AS course_id) AS src
         ON target.student_id = src.student_id AND target.course_id = src.course_id
         WHEN MATCHED THEN
           UPDATE SET grade = @grade, status = @status, completed_semester = @completed_semester
         WHEN NOT MATCHED THEN
           INSERT (student_id, course_id, grade, status, completed_semester)
           VALUES (@student_id, @course_id, @grade, @status, @completed_semester);`
      );
    return;
  }

  const store = getDemoStore();
  if (!store.courses.some((c) => c.course_id === input.course_id)) {
    throw new RepositoryError("Course not found.", 404);
  }
  const existing = store.studentCourses.find(
    (sc) => sc.student_id === studentId && sc.course_id === input.course_id
  );
  if (existing) {
    existing.status = input.status;
    existing.grade = grade;
    existing.completed_semester = completedSemester;
  } else {
    store.studentCourses.push({
      student_id: studentId,
      course_id: input.course_id,
      status: input.status,
      grade,
      completed_semester: completedSemester,
    });
  }
}

export async function deleteStudentCourse(
  studentId: number,
  courseId: number
): Promise<void> {
  const { pool } = await getDbContext();
  if (pool) {
    await pool
      .request()
      .input("student_id", sql.Int, studentId)
      .input("course_id", sql.Int, courseId)
      .query(
        "DELETE FROM dbo.Student_Courses WHERE student_id = @student_id AND course_id = @course_id"
      );
    return;
  }
  const store = getDemoStore();
  store.studentCourses = store.studentCourses.filter(
    (sc) => !(sc.student_id === studentId && sc.course_id === courseId)
  );
}

export async function getStudentSkills(
  studentId: number
): Promise<StudentSkillDetail[]> {
  const { pool } = await getDbContext();
  if (pool) {
    const res = await pool
      .request()
      .input("student_id", sql.Int, studentId)
      .query(
        `SELECT ss.student_id, ss.skill_id, ss.proficiency_score, ss.skill_level, ss.assessed_at,
                sk.skill_name, sk.category, sk.description
         FROM dbo.Student_Skills ss
         INNER JOIN dbo.Skills sk ON ss.skill_id = sk.skill_id
         WHERE ss.student_id = @student_id
         ORDER BY ss.proficiency_score DESC, sk.skill_name`
      );
    return res.recordset.map((r) => ({
      student_id: Number(r.student_id),
      skill_id: Number(r.skill_id),
      proficiency_score: Number(r.proficiency_score),
      skill_level: r.skill_level as SkillLevel,
      assessed_at: toIso(r.assessed_at),
      skill_name: String(r.skill_name),
      category: String(r.category),
      description: String(r.description),
    }));
  }

  const store = getDemoStore();
  return store.studentSkills
    .filter((ss) => ss.student_id === studentId)
    .map((ss) => {
      const sk = store.skills.find((s) => s.skill_id === ss.skill_id)!;
      return {
        ...ss,
        skill_name: sk.skill_name,
        category: sk.category,
        description: sk.description,
      };
    })
    .sort((a, b) => b.proficiency_score - a.proficiency_score);
}

export async function upsertStudentSkill(
  studentId: number,
  input: { skill_id: number; proficiency_score: number; skill_level?: SkillLevel }
): Promise<void> {
  const score = round2(input.proficiency_score);
  const level = input.skill_level ?? deriveSkillLevel(score);

  const { pool } = await getDbContext();
  if (pool) {
    await pool
      .request()
      .input("student_id", sql.Int, studentId)
      .input("skill_id", sql.Int, input.skill_id)
      .input("proficiency_score", sql.Decimal(4, 2), score)
      .input("skill_level", sql.NVarChar(20), level)
      .query(
        `MERGE dbo.Student_Skills AS target
         USING (SELECT @student_id AS student_id, @skill_id AS skill_id) AS src
         ON target.student_id = src.student_id AND target.skill_id = src.skill_id
         WHEN MATCHED THEN
           UPDATE SET proficiency_score = @proficiency_score, skill_level = @skill_level, assessed_at = GETDATE()
         WHEN NOT MATCHED THEN
           INSERT (student_id, skill_id, proficiency_score, skill_level)
           VALUES (@student_id, @skill_id, @proficiency_score, @skill_level);`
      );
    return;
  }

  const store = getDemoStore();
  if (!store.skills.some((s) => s.skill_id === input.skill_id)) {
    throw new RepositoryError("Skill not found.", 404);
  }
  const existing = store.studentSkills.find(
    (ss) => ss.student_id === studentId && ss.skill_id === input.skill_id
  );
  const now = new Date().toISOString();
  if (existing) {
    existing.proficiency_score = score;
    existing.skill_level = level;
    existing.assessed_at = now;
  } else {
    store.studentSkills.push({
      student_id: studentId,
      skill_id: input.skill_id,
      proficiency_score: score,
      skill_level: level,
      assessed_at: now,
    });
  }
}

export async function deleteStudentSkill(
  studentId: number,
  skillId: number
): Promise<void> {
  const { pool } = await getDbContext();
  if (pool) {
    await pool
      .request()
      .input("student_id", sql.Int, studentId)
      .input("skill_id", sql.Int, skillId)
      .query(
        "DELETE FROM dbo.Student_Skills WHERE student_id = @student_id AND skill_id = @skill_id"
      );
    return;
  }
  const store = getDemoStore();
  store.studentSkills = store.studentSkills.filter(
    (ss) => !(ss.student_id === studentId && ss.skill_id === skillId)
  );
}

export async function getStudentTechnologies(
  studentId: number
): Promise<StudentTechnologyDetail[]> {
  const { pool } = await getDbContext();
  if (pool) {
    const res = await pool
      .request()
      .input("student_id", sql.Int, studentId)
      .query(
        `SELECT st.student_id, st.tech_id, st.experience_level, st.years_used,
                t.tech_name, t.tech_type
         FROM dbo.Student_Technologies st
         INNER JOIN dbo.Technologies t ON st.tech_id = t.tech_id
         WHERE st.student_id = @student_id
         ORDER BY st.years_used DESC, t.tech_name`
      );
    return res.recordset.map((r) => ({
      student_id: Number(r.student_id),
      tech_id: Number(r.tech_id),
      experience_level: r.experience_level as ExperienceLevel,
      years_used: Number(r.years_used),
      tech_name: String(r.tech_name),
      tech_type: r.tech_type as TechType,
    }));
  }

  const store = getDemoStore();
  return store.studentTechnologies
    .filter((st) => st.student_id === studentId)
    .map((st) => {
      const t = store.technologies.find((tc) => tc.tech_id === st.tech_id)!;
      return {
        ...st,
        tech_name: t.tech_name,
        tech_type: t.tech_type,
      };
    })
    .sort((a, b) => b.years_used - a.years_used);
}

export async function upsertStudentTechnology(
  studentId: number,
  input: { tech_id: number; experience_level: ExperienceLevel; years_used: number }
): Promise<void> {
  const years = Math.round(input.years_used * 10) / 10;
  const { pool } = await getDbContext();
  if (pool) {
    await pool
      .request()
      .input("student_id", sql.Int, studentId)
      .input("tech_id", sql.Int, input.tech_id)
      .input("experience_level", sql.NVarChar(20), input.experience_level)
      .input("years_used", sql.Decimal(3, 1), years)
      .query(
        `MERGE dbo.Student_Technologies AS target
         USING (SELECT @student_id AS student_id, @tech_id AS tech_id) AS src
         ON target.student_id = src.student_id AND target.tech_id = src.tech_id
         WHEN MATCHED THEN
           UPDATE SET experience_level = @experience_level, years_used = @years_used
         WHEN NOT MATCHED THEN
           INSERT (student_id, tech_id, experience_level, years_used)
           VALUES (@student_id, @tech_id, @experience_level, @years_used);`
      );
    return;
  }

  const store = getDemoStore();
  if (!store.technologies.some((t) => t.tech_id === input.tech_id)) {
    throw new RepositoryError("Technology not found.", 404);
  }
  const existing = store.studentTechnologies.find(
    (st) => st.student_id === studentId && st.tech_id === input.tech_id
  );
  if (existing) {
    existing.experience_level = input.experience_level;
    existing.years_used = years;
  } else {
    store.studentTechnologies.push({
      student_id: studentId,
      tech_id: input.tech_id,
      experience_level: input.experience_level,
      years_used: years,
    });
  }
}

export async function deleteStudentTechnology(
  studentId: number,
  techId: number
): Promise<void> {
  const { pool } = await getDbContext();
  if (pool) {
    await pool
      .request()
      .input("student_id", sql.Int, studentId)
      .input("tech_id", sql.Int, techId)
      .query(
        "DELETE FROM dbo.Student_Technologies WHERE student_id = @student_id AND tech_id = @tech_id"
      );
    return;
  }
  const store = getDemoStore();
  store.studentTechnologies = store.studentTechnologies.filter(
    (st) => !(st.student_id === studentId && st.tech_id === techId)
  );
}

export async function getStudentPredictions(
  studentId: number
): Promise<PredictionDetail[]> {
  const { pool } = await getDbContext();
  if (pool) {
    const res = await pool
      .request()
      .input("student_id", sql.Int, studentId)
      .query(
        `SELECT p.prediction_id, p.student_id, p.career_id, p.match_score, p.ai_summary, p.predicted_at,
                cp.career_name, cp.domain, cp.avg_salary_usd, cp.demand_level
         FROM dbo.Predictions p
         INNER JOIN dbo.Career_Paths cp ON p.career_id = cp.career_id
         WHERE p.student_id = @student_id
         ORDER BY p.predicted_at DESC, p.prediction_id DESC`
      );
    return res.recordset.map((r) => ({
      prediction_id: Number(r.prediction_id),
      student_id: Number(r.student_id),
      career_id: Number(r.career_id),
      match_score: Number(r.match_score),
      ai_summary: r.ai_summary ? String(r.ai_summary) : null,
      predicted_at: toIso(r.predicted_at),
      career_name: String(r.career_name),
      domain: String(r.domain),
      avg_salary_usd: Number(r.avg_salary_usd),
      demand_level: r.demand_level as DemandLevel,
    }));
  }

  const store = getDemoStore();
  return store.predictions
    .filter((p) => p.student_id === studentId)
    .map((p) => {
      const cp = store.careerPaths.find((c) => c.career_id === p.career_id)!;
      return {
        ...p,
        career_name: cp.career_name,
        domain: cp.domain,
        avg_salary_usd: cp.avg_salary_usd,
        demand_level: cp.demand_level,
      };
    })
    .sort(
      (a, b) =>
        new Date(b.predicted_at).getTime() - new Date(a.predicted_at).getTime() ||
        b.prediction_id - a.prediction_id
    );
}

export async function getLiveMatches(studentId: number): Promise<LiveCareerMatch[]> {
  const { pool } = await getDbContext();
  if (pool) {
    // Runs the Q44 Weighted Score CTE directly in MS SQL Server + fetches requirements breakdown
    const [cteRes, reqRes, skRes] = await Promise.all([
      pool
        .request()
        .input("student_id", sql.Int, studentId)
        .query(`
          WITH WeightedMatchCTE AS (
            SELECT
              cp.career_id,
              cp.career_name,
              cp.domain,
              cp.avg_salary_usd,
              cp.demand_level,
              cp.description,
              SUM(
                (CASE
                  WHEN ISNULL(ss.proficiency_score, 0.00) >= csr.required_score THEN 1.00
                  ELSE ISNULL(ss.proficiency_score, 0.00) / csr.required_score
                END) * csr.weight
              ) / NULLIF(SUM(csr.weight), 0) * 100.00 AS computed_match_pct
            FROM dbo.Career_Paths cp
            LEFT JOIN dbo.Career_Skill_Requirements csr ON cp.career_id = csr.career_id
            LEFT JOIN dbo.Student_Skills ss ON ss.student_id = @student_id AND csr.skill_id = ss.skill_id
            GROUP BY cp.career_id, cp.career_name, cp.domain, cp.avg_salary_usd, cp.demand_level, cp.description
          )
          SELECT career_id, career_name, domain, avg_salary_usd, demand_level, description,
                 CAST(ISNULL(computed_match_pct, 0.00) AS DECIMAL(5,2)) AS computed_match_pct
          FROM WeightedMatchCTE
          ORDER BY computed_match_pct DESC, avg_salary_usd DESC;
        `),
      pool.request().query(`
        SELECT csr.career_id, csr.skill_id, csr.required_score, csr.weight, sk.skill_name, sk.category
        FROM dbo.Career_Skill_Requirements csr
        INNER JOIN dbo.Skills sk ON csr.skill_id = sk.skill_id
        ORDER BY csr.career_id, csr.weight DESC
      `),
      pool
        .request()
        .input("student_id", sql.Int, studentId)
        .query("SELECT skill_id, proficiency_score FROM dbo.Student_Skills WHERE student_id = @student_id"),
    ]);

    const scoreMap = new Map<number, number>();
    for (const row of skRes.recordset) {
      scoreMap.set(Number(row.skill_id), Number(row.proficiency_score));
    }

    const reqsByCareer = new Map<number, CareerSkillRequirementDetail[]>();
    for (const r of reqRes.recordset) {
      const cid = Number(r.career_id);
      const list = reqsByCareer.get(cid) ?? [];
      list.push({
        career_id: cid,
        skill_id: Number(r.skill_id),
        required_score: Number(r.required_score),
        weight: Number(r.weight),
        skill_name: String(r.skill_name),
        category: String(r.category),
      });
      reqsByCareer.set(cid, list);
    }

    return cteRes.recordset.map((c) => {
      const reqs = reqsByCareer.get(Number(c.career_id)) ?? [];
      const computed = computeMatchFromMaps(
        {
          career_id: Number(c.career_id),
          career_name: String(c.career_name),
          domain: String(c.domain),
          avg_salary_usd: Number(c.avg_salary_usd),
          demand_level: c.demand_level as DemandLevel,
          description: String(c.description),
        },
        reqs,
        scoreMap
      );
      return {
        ...computed,
        computed_match_pct: Number(c.computed_match_pct),
      };
    });
  }

  const store = getDemoStore();
  const scoreMap = new Map<number, number>();
  for (const ss of store.studentSkills) {
    if (ss.student_id === studentId) {
      scoreMap.set(ss.skill_id, ss.proficiency_score);
    }
  }

  return store.careerPaths
    .map((cp) => {
      const reqs: CareerSkillRequirementDetail[] = store.careerSkillRequirements
        .filter((r) => r.career_id === cp.career_id)
        .map((r) => {
          const sk = store.skills.find((s) => s.skill_id === r.skill_id)!;
          return {
            ...r,
            skill_name: sk.skill_name,
            category: sk.category,
          };
        })
        .sort((a, b) => b.weight - a.weight);

      return computeMatchFromMaps(cp, reqs, scoreMap);
    })
    .sort(
      (a, b) =>
        b.computed_match_pct - a.computed_match_pct ||
        b.avg_salary_usd - a.avg_salary_usd
    );
}

export async function createPrediction(
  studentId: number,
  careerId: number
): Promise<PredictionDetail> {
  const student = await getPublicStudentById(studentId);
  if (!student) throw new RepositoryError("Student not found.", 404);
  if (!student.is_active) {
    throw new RepositoryError(
      "Cannot generate career prediction for an inactive student account.",
      403
    );
  }

  const matches = await getLiveMatches(studentId);
  const targetMatch = matches.find((m) => m.career_id === careerId);
  if (!targetMatch) {
    throw new RepositoryError("Target career path not found.", 404);
  }

  const aiSummary = await generateCareerSummary(
    student.full_name,
    student.cgpa,
    targetMatch
  );

  const { pool } = await getDbContext();
  if (pool) {
    try {
      const ins = await pool
        .request()
        .input("student_id", sql.Int, studentId)
        .input("career_id", sql.Int, careerId)
        .input("match_score", sql.Decimal(5, 2), targetMatch.computed_match_pct)
        .input("ai_summary", sql.NVarChar(500), aiSummary)
        .query(`
          INSERT INTO dbo.Predictions (student_id, career_id, match_score, ai_summary)
          OUTPUT INSERTED.prediction_id, INSERTED.predicted_at
          VALUES (@student_id, @career_id, @match_score, @ai_summary);
        `);
      const row = ins.recordset[0];
      return {
        prediction_id: Number(row.prediction_id),
        student_id: studentId,
        career_id: careerId,
        match_score: targetMatch.computed_match_pct,
        ai_summary: aiSummary,
        predicted_at: toIso(row.predicted_at),
        career_name: targetMatch.career_name,
        domain: targetMatch.domain,
        avg_salary_usd: targetMatch.avg_salary_usd,
        demand_level: targetMatch.demand_level,
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Database error";
      if (msg.toLowerCase().includes("inactive student")) {
        throw new RepositoryError(msg, 403);
      }
      throw new RepositoryError(msg, 400);
    }
  }

  const store = getDemoStore();
  // Mirror trg_ValidateActiveStudentPrediction
  const rawStudent = store.students.find((s) => s.student_id === studentId);
  if (!rawStudent || !rawStudent.is_active) {
    throw new RepositoryError(
      "Cannot generate career prediction for an inactive student account.",
      403
    );
  }

  const prediction = {
    prediction_id: store.nextIds.prediction++,
    student_id: studentId,
    career_id: careerId,
    match_score: targetMatch.computed_match_pct,
    ai_summary: aiSummary,
    predicted_at: new Date().toISOString(),
  };
  store.predictions.push(prediction);
  return {
    ...prediction,
    career_name: targetMatch.career_name,
    domain: targetMatch.domain,
    avg_salary_usd: targetMatch.avg_salary_usd,
    demand_level: targetMatch.demand_level,
  };
}

export async function deletePrediction(
  studentId: number,
  predictionId: number,
  isAdmin: boolean
): Promise<void> {
  const { pool } = await getDbContext();
  if (pool) {
    const req = pool.request().input("prediction_id", sql.Int, predictionId);
    if (!isAdmin) req.input("student_id", sql.Int, studentId);
    const res = await req.query(
      isAdmin
        ? "DELETE FROM dbo.Predictions WHERE prediction_id = @prediction_id"
        : "DELETE FROM dbo.Predictions WHERE prediction_id = @prediction_id AND student_id = @student_id"
    );
    if (res.rowsAffected[0] === 0) {
      throw new RepositoryError("Prediction not found.", 404);
    }
    return;
  }

  const store = getDemoStore();
  const idx = store.predictions.findIndex(
    (p) =>
      p.prediction_id === predictionId &&
      (isAdmin || p.student_id === studentId)
  );
  if (idx === -1) throw new RepositoryError("Prediction not found.", 404);
  store.predictions.splice(idx, 1);
}

export async function getCareers(
  studentId?: number
): Promise<CareerWithRequirements[]> {
  const { pool } = await getDbContext();
  const liveMatchMap = new Map<number, number>();
  if (studentId) {
    const matches = await getLiveMatches(studentId);
    for (const m of matches) {
      liveMatchMap.set(m.career_id, m.computed_match_pct);
    }
  }

  if (pool) {
    const [cpRes, reqRes, lrRes, predRes] = await Promise.all([
      pool.request().query(
        "SELECT career_id, career_name, domain, avg_salary_usd, demand_level, description FROM dbo.Career_Paths ORDER BY avg_salary_usd DESC"
      ),
      pool.request().query(`
        SELECT csr.career_id, csr.skill_id, csr.required_score, csr.weight, sk.skill_name, sk.category
        FROM dbo.Career_Skill_Requirements csr
        INNER JOIN dbo.Skills sk ON csr.skill_id = sk.skill_id
        ORDER BY csr.weight DESC
      `),
      pool.request().query("SELECT skill_id, COUNT(*) AS cnt FROM dbo.Learning_Resources GROUP BY skill_id"),
      pool.request().query("SELECT career_id, COUNT(*) AS cnt FROM dbo.Predictions GROUP BY career_id"),
    ]);

    const resCountBySkill = new Map<number, number>();
    for (const r of lrRes.recordset) {
      resCountBySkill.set(Number(r.skill_id), Number(r.cnt));
    }

    const predCountByCareer = new Map<number, number>();
    for (const r of predRes.recordset) {
      predCountByCareer.set(Number(r.career_id), Number(r.cnt));
    }

    const reqsByCareer = new Map<number, CareerSkillRequirementDetail[]>();
    for (const r of reqRes.recordset) {
      const cid = Number(r.career_id);
      const list = reqsByCareer.get(cid) ?? [];
      list.push({
        career_id: cid,
        skill_id: Number(r.skill_id),
        required_score: Number(r.required_score),
        weight: Number(r.weight),
        skill_name: String(r.skill_name),
        category: String(r.category),
      });
      reqsByCareer.set(cid, list);
    }

    return cpRes.recordset.map((c) => {
      const cid = Number(c.career_id);
      const reqs = reqsByCareer.get(cid) ?? [];
      const resourceCount = reqs.reduce(
        (acc, req) => acc + (resCountBySkill.get(req.skill_id) ?? 0),
        0
      );
      return {
        career_id: cid,
        career_name: String(c.career_name),
        domain: String(c.domain),
        avg_salary_usd: Number(c.avg_salary_usd),
        demand_level: c.demand_level as DemandLevel,
        description: String(c.description),
        requirements: reqs,
        resource_count: resourceCount,
        prediction_count: predCountByCareer.get(cid) ?? 0,
        live_match_score: liveMatchMap.get(cid),
      };
    });
  }

  const store = getDemoStore();
  return [...store.careerPaths]
    .sort((a, b) => b.avg_salary_usd - a.avg_salary_usd)
    .map((cp) => {
      const reqs = store.careerSkillRequirements
        .filter((r) => r.career_id === cp.career_id)
        .map((r) => {
          const sk = store.skills.find((s) => s.skill_id === r.skill_id)!;
          return {
            ...r,
            skill_name: sk.skill_name,
            category: sk.category,
          };
        })
        .sort((a, b) => b.weight - a.weight);

      const skillIds = new Set(reqs.map((r) => r.skill_id));
      const resourceCount = store.learningResources.filter((lr) =>
        skillIds.has(lr.skill_id)
      ).length;
      const predictionCount = store.predictions.filter(
        (p) => p.career_id === cp.career_id
      ).length;

      return {
        ...cp,
        requirements: reqs,
        resource_count: resourceCount,
        prediction_count: predictionCount,
        live_match_score: liveMatchMap.get(cp.career_id),
      };
    });
}

export async function getRoadmap(
  studentId: number,
  opts: { careerId?: number; predictionId?: number }
): Promise<RoadmapPayload> {
  const predictions = await getStudentPredictions(studentId);
  let selectedPrediction: PredictionDetail | null = null;
  let targetCareerId = opts.careerId;

  if (opts.predictionId) {
    selectedPrediction =
      predictions.find((p) => p.prediction_id === opts.predictionId) ?? null;
    if (selectedPrediction) {
      targetCareerId = selectedPrediction.career_id;
    }
  } else if (!targetCareerId && predictions.length > 0) {
    selectedPrediction = predictions[0];
    targetCareerId = selectedPrediction.career_id;
  }

  const liveMatches = await getLiveMatches(studentId);
  const chosenMatch =
    (targetCareerId
      ? liveMatches.find((m) => m.career_id === targetCareerId)
      : undefined) ?? liveMatches[0];

  if (!chosenMatch) {
    throw new RepositoryError("No career paths available.", 404);
  }

  if (!selectedPrediction) {
    selectedPrediction =
      predictions.find((p) => p.career_id === chosenMatch.career_id) ?? null;
  }

  const resources = await getAllLearningResources();
  const skillsCatalog = (await getCatalog()).skills;
  const skillCategoryMap = new Map(
    skillsCatalog.map((s) => [s.skill_id, s.category])
  );

  const gaps: SkillGapRow[] = chosenMatch.requirements
    .map((req) => {
      const skillResources = resources.filter(
        (lr) => lr.skill_id === req.skill_id
      );
      return {
        skill_id: req.skill_id,
        skill_name: req.skill_name,
        category: skillCategoryMap.get(req.skill_id) ?? "General",
        current_score: req.current_score,
        required_score: req.required_score,
        weight: req.weight,
        skill_gap: req.skill_gap,
        gap_status: req.gap_status,
        resources: skillResources,
      };
    })
    .sort((a, b) => b.skill_gap - a.skill_gap || b.weight - a.weight);

  const recommendedResources: Array<LearningResourceDetail & { skill_gap: number }> = [];
  for (const g of gaps) {
    if (g.skill_gap > 0) {
      for (const r of g.resources) {
        recommendedResources.push({
          ...r,
          skill_name: g.skill_name,
          skill_category: g.category,
          skill_gap: g.skill_gap,
        });
      }
    }
  }

  return {
    career: {
      career_id: chosenMatch.career_id,
      career_name: chosenMatch.career_name,
      domain: chosenMatch.domain,
      avg_salary_usd: chosenMatch.avg_salary_usd,
      demand_level: chosenMatch.demand_level,
      description: chosenMatch.description,
    },
    match_score: chosenMatch.computed_match_pct,
    prediction: selectedPrediction,
    gaps,
    recommended_resources: recommendedResources,
  };
}

export async function getStudentDashboard(
  studentId: number
): Promise<StudentDashboardPayload> {
  const { dbStatus } = await getDbContext();
  const student = await getPublicStudentById(studentId);
  if (!student) throw new RepositoryError("Student not found.", 404);

  const [courses, skills, technologies, predictions, liveMatches, roadmap] =
    await Promise.all([
      getStudentCourses(studentId),
      getStudentSkills(studentId),
      getStudentTechnologies(studentId),
      getStudentPredictions(studentId),
      getLiveMatches(studentId),
      getRoadmap(studentId, {}),
    ]);

  const completedCredits = courses
    .filter((c) => c.status === "Completed")
    .reduce((sum, c) => sum + c.credit_hours, 0);

  return {
    dbStatus,
    student,
    courses,
    completedCredits,
    skills,
    technologies,
    predictions,
    liveMatches,
    topGaps: roadmap.gaps,
  };
}

export async function getAllLearningResources(): Promise<LearningResourceDetail[]> {
  const { pool } = await getDbContext();
  if (pool) {
    const res = await pool.request().query(`
      SELECT lr.resource_id, lr.skill_id, lr.title, lr.platform, lr.difficulty, lr.resource_url,
             sk.skill_name, sk.category AS skill_category
      FROM dbo.Learning_Resources lr
      INNER JOIN dbo.Skills sk ON lr.skill_id = sk.skill_id
      ORDER BY sk.skill_name, lr.difficulty
    `);
    return res.recordset.map((r) => ({
      resource_id: Number(r.resource_id),
      skill_id: Number(r.skill_id),
      title: String(r.title),
      platform: String(r.platform),
      difficulty: r.difficulty as DifficultyLevel,
      resource_url: String(r.resource_url),
      skill_name: String(r.skill_name),
      skill_category: String(r.skill_category),
    }));
  }

  const store = getDemoStore();
  return store.learningResources
    .map((lr) => {
      const sk = store.skills.find((s) => s.skill_id === lr.skill_id)!;
      return {
        ...lr,
        skill_name: sk.skill_name,
        skill_category: sk.category,
      };
    })
    .sort((a, b) => a.skill_name.localeCompare(b.skill_name));
}

// ============================================================================
// ADMIN ANALYTICS & DIRECTORY
// ============================================================================

export async function getAdminStudents(): Promise<StudentDashboardRow[]> {
  const { pool } = await getDbContext();
  if (pool) {
    const res = await pool.request().query(`
      SELECT
        s.student_id, s.student_code, s.full_name, s.email, s.dept_id,
        d.dept_code, d.dept_name, s.cgpa, s.semester, s.role, s.is_active,
        COUNT(DISTINCT ss.skill_id) AS skills_assessed,
        COUNT(DISTINCT st.tech_id) AS technologies_known,
        COUNT(DISTINCT CASE WHEN sc.status = 'Completed' THEN sc.course_id END) AS courses_completed,
        MAX(p.match_score) AS best_match_score
      FROM dbo.Students s
      INNER JOIN dbo.Departments d ON s.dept_id = d.dept_id
      LEFT JOIN dbo.Student_Skills ss ON s.student_id = ss.student_id
      LEFT JOIN dbo.Student_Technologies st ON s.student_id = st.student_id
      LEFT JOIN dbo.Student_Courses sc ON s.student_id = sc.student_id
      LEFT JOIN dbo.Predictions p ON s.student_id = p.student_id
      GROUP BY s.student_id, s.student_code, s.full_name, s.email, s.dept_id,
               d.dept_code, d.dept_name, s.cgpa, s.semester, s.role, s.is_active
      ORDER BY s.role ASC, s.student_code ASC
    `);
    return res.recordset.map((r) => ({
      student_id: Number(r.student_id),
      student_code: String(r.student_code),
      full_name: String(r.full_name),
      email: String(r.email),
      dept_id: Number(r.dept_id),
      dept_code: String(r.dept_code),
      dept_name: String(r.dept_name),
      cgpa: Number(r.cgpa),
      semester: Number(r.semester),
      role: r.role as UserRole,
      is_active: Boolean(r.is_active),
      skills_assessed: Number(r.skills_assessed),
      technologies_known: Number(r.technologies_known),
      courses_completed: Number(r.courses_completed),
      best_match_score: r.best_match_score !== null ? Number(r.best_match_score) : null,
    }));
  }

  const store = getDemoStore();
  return store.students
    .map((s) => {
      const d = store.departments.find((dp) => dp.dept_id === s.dept_id)!;
      const preds = store.predictions.filter((p) => p.student_id === s.student_id);
      const best =
        preds.length > 0 ? Math.max(...preds.map((p) => p.match_score)) : null;
      return {
        student_id: s.student_id,
        student_code: s.student_code,
        full_name: s.full_name,
        email: s.email,
        dept_id: s.dept_id,
        dept_code: d.dept_code,
        dept_name: d.dept_name,
        cgpa: s.cgpa,
        semester: s.semester,
        role: s.role,
        is_active: s.is_active,
        skills_assessed: store.studentSkills.filter((ss) => ss.student_id === s.student_id).length,
        technologies_known: store.studentTechnologies.filter((st) => st.student_id === s.student_id).length,
        courses_completed: store.studentCourses.filter(
          (sc) => sc.student_id === s.student_id && sc.status === "Completed"
        ).length,
        best_match_score: best,
      };
    })
    .sort((a, b) => a.role.localeCompare(b.role) || a.student_code.localeCompare(b.student_code));
}

export async function updateAdminStudent(
  studentId: number,
  input: {
    is_active?: boolean;
    cgpa?: number;
    semester?: number;
    dept_id?: number;
    role?: UserRole;
  }
): Promise<StudentDashboardRow> {
  const { pool } = await getDbContext();
  if (pool) {
    const existingRes = await pool
      .request()
      .input("student_id", sql.Int, studentId)
      .query("SELECT * FROM dbo.Students WHERE student_id = @student_id");
    const existing = existingRes.recordset[0];
    if (!existing) throw new RepositoryError("Student not found.", 404);

    await pool
      .request()
      .input("student_id", sql.Int, studentId)
      .input(
        "is_active",
        sql.Bit,
        input.is_active !== undefined ? input.is_active : Boolean(existing.is_active)
      )
      .input(
        "cgpa",
        sql.Decimal(3, 2),
        input.cgpa !== undefined ? input.cgpa : Number(existing.cgpa)
      )
      .input(
        "semester",
        sql.Int,
        input.semester !== undefined ? input.semester : Number(existing.semester)
      )
      .input(
        "dept_id",
        sql.Int,
        input.dept_id !== undefined ? input.dept_id : Number(existing.dept_id)
      )
      .input(
        "role",
        sql.NVarChar(10),
        input.role !== undefined ? input.role : String(existing.role)
      )
      .query(
        `UPDATE dbo.Students
         SET is_active = @is_active, cgpa = @cgpa, semester = @semester, dept_id = @dept_id, role = @role
         WHERE student_id = @student_id`
      );
    const list = await getAdminStudents();
    const row = list.find((s) => s.student_id === studentId);
    if (!row) throw new RepositoryError("Student not found.", 404);
    return row;
  }

  const store = getDemoStore();
  const s = store.students.find((st) => st.student_id === studentId);
  if (!s) throw new RepositoryError("Student not found.", 404);
  if (input.is_active !== undefined) s.is_active = input.is_active;
  if (input.cgpa !== undefined) s.cgpa = round2(input.cgpa);
  if (input.semester !== undefined) s.semester = input.semester;
  if (input.dept_id !== undefined) s.dept_id = input.dept_id;
  if (input.role !== undefined) s.role = input.role;

  const list = await getAdminStudents();
  return list.find((row) => row.student_id === studentId)!;
}

export async function getAdminAnalytics(): Promise<AdminAnalyticsPayload> {
  const { pool, dbStatus } = await getDbContext();
  const { tableCounts } = await getHealthStatus();

  if (pool) {
    const [
      deptRes,
      popRes,
      bandRes,
      tierRes,
      unpredRes,
      unusedTechRes,
      recentRes,
      totalsRes,
    ] = await Promise.all([
      pool.request().query(`
        SELECT d.dept_code, d.dept_name,
               COUNT(DISTINCT s.student_id) AS total_students,
               CAST(AVG(s.cgpa) AS DECIMAL(4,2)) AS avg_dept_cgpa,
               COUNT(p.prediction_id) AS total_predictions,
               CAST(AVG(p.match_score) AS DECIMAL(5,2)) AS avg_match_score
        FROM dbo.Departments d
        LEFT JOIN dbo.Students s ON d.dept_id = s.dept_id AND s.role = 'student'
        LEFT JOIN dbo.Predictions p ON s.student_id = p.student_id
        GROUP BY d.dept_code, d.dept_name
        ORDER BY total_predictions DESC, total_students DESC
      `),
      pool.request().query(`
        SELECT cp.career_id, cp.career_name, cp.domain,
               COUNT(p.prediction_id) AS prediction_count,
               CAST(AVG(p.match_score) AS DECIMAL(5,2)) AS avg_match_score
        FROM dbo.Career_Paths cp
        LEFT JOIN dbo.Predictions p ON cp.career_id = p.career_id
        GROUP BY cp.career_id, cp.career_name, cp.domain
        ORDER BY prediction_count DESC, avg_match_score DESC
      `),
      pool.request().query(`
        SELECT
          CASE
            WHEN match_score >= 90.00 THEN 'Strong Fit (90%+)'
            WHEN match_score >= 80.00 THEN 'Good Fit (80-89%)'
            ELSE 'Developing Fit (<80%)'
          END AS confidence_band,
          COUNT(*) AS total_predictions,
          CAST(AVG(match_score) AS DECIMAL(5,2)) AS avg_band_score
        FROM dbo.Predictions
        GROUP BY CASE
            WHEN match_score >= 90.00 THEN 'Strong Fit (90%+)'
            WHEN match_score >= 80.00 THEN 'Good Fit (80-89%)'
            ELSE 'Developing Fit (<80%)'
          END
        ORDER BY avg_band_score DESC
      `),
      pool.request().query(`
        SELECT
          CASE
            WHEN cgpa >= 3.80 THEN 'Summa Cum Laude (Elite)'
            WHEN cgpa >= 3.50 THEN 'Magna Cum Laude (High)'
            WHEN cgpa >= 3.00 THEN 'Good Standing'
            ELSE 'Academic Support Needed'
          END AS academic_tier,
          COUNT(*) AS student_count
        FROM dbo.Students
        WHERE role = 'student'
        GROUP BY CASE
            WHEN cgpa >= 3.80 THEN 'Summa Cum Laude (Elite)'
            WHEN cgpa >= 3.50 THEN 'Magna Cum Laude (High)'
            WHEN cgpa >= 3.00 THEN 'Good Standing'
            ELSE 'Academic Support Needed'
          END
      `),
      pool.request().query(`
        SELECT s.student_id, s.student_code, s.full_name, d.dept_code, s.semester, s.cgpa
        FROM dbo.Students s
        INNER JOIN dbo.Departments d ON s.dept_id = d.dept_id
        LEFT JOIN dbo.Predictions p ON s.student_id = p.student_id
        WHERE s.role = 'student' AND s.is_active = 1 AND p.prediction_id IS NULL
      `),
      pool.request().query(`
        SELECT tech_id, tech_name, tech_type
        FROM dbo.Technologies
        WHERE tech_id NOT IN (SELECT DISTINCT tech_id FROM dbo.Student_Technologies)
      `),
      pool.request().query(`
        SELECT TOP 10 p.prediction_id, p.student_id, p.career_id, p.match_score, p.ai_summary, p.predicted_at,
                      cp.career_name, cp.domain, cp.avg_salary_usd, cp.demand_level,
                      s.student_code, s.full_name, d.dept_code
        FROM dbo.Predictions p
        INNER JOIN dbo.Students s ON p.student_id = s.student_id
        INNER JOIN dbo.Departments d ON s.dept_id = d.dept_id
        INNER JOIN dbo.Career_Paths cp ON p.career_id = cp.career_id
        ORDER BY p.predicted_at DESC, p.prediction_id DESC
      `),
      pool.request().query(`
        SELECT
          (SELECT COUNT(*) FROM dbo.Students WHERE role = 'student' AND is_active = 1) AS active_students,
          (SELECT COUNT(*) FROM dbo.Students WHERE role = 'student') AS total_students,
          (SELECT COUNT(*) FROM dbo.Career_Paths) AS total_careers,
          (SELECT COUNT(*) FROM dbo.Predictions) AS total_predictions,
          (SELECT CAST(ISNULL(AVG(cgpa), 0) AS DECIMAL(4,2)) FROM dbo.Students WHERE role = 'student' AND is_active = 1) AS avg_cgpa,
          (SELECT CAST(ISNULL(AVG(match_score), 0) AS DECIMAL(5,2)) FROM dbo.Predictions) AS avg_match_score
      `),
    ]);

    const tRow = totalsRes.recordset[0];
    return {
      dbStatus,
      tableCounts,
      totals: {
        active_students: Number(tRow.active_students),
        total_students: Number(tRow.total_students),
        total_careers: Number(tRow.total_careers),
        total_predictions: Number(tRow.total_predictions),
        avg_cgpa: Number(tRow.avg_cgpa),
        avg_match_score: Number(tRow.avg_match_score),
        unpredicted_students: unpredRes.recordset.length,
      },
      departmentStats: deptRes.recordset.map((r) => ({
        dept_code: String(r.dept_code),
        dept_name: String(r.dept_name),
        total_students: Number(r.total_students),
        avg_dept_cgpa: r.avg_dept_cgpa !== null ? Number(r.avg_dept_cgpa) : null,
        total_predictions: Number(r.total_predictions),
        avg_match_score: r.avg_match_score !== null ? Number(r.avg_match_score) : null,
      })),
      careerPopularity: popRes.recordset.map((r) => ({
        career_id: Number(r.career_id),
        career_name: String(r.career_name),
        domain: String(r.domain),
        prediction_count: Number(r.prediction_count),
        avg_match_score: r.avg_match_score !== null ? Number(r.avg_match_score) : null,
      })),
      confidenceBands: bandRes.recordset.map((r) => ({
        confidence_band: String(r.confidence_band),
        total_predictions: Number(r.total_predictions),
        avg_band_score: Number(r.avg_band_score),
      })),
      academicTiers: tierRes.recordset.map((r) => ({
        academic_tier: String(r.academic_tier),
        student_count: Number(r.student_count),
      })),
      unpredictedStudents: unpredRes.recordset.map((r) => ({
        student_id: Number(r.student_id),
        student_code: String(r.student_code),
        full_name: String(r.full_name),
        dept_code: String(r.dept_code),
        semester: Number(r.semester),
        cgpa: Number(r.cgpa),
      })),
      unusedTechnologies: unusedTechRes.recordset,
      recentPredictions: recentRes.recordset.map((r) => ({
        prediction_id: Number(r.prediction_id),
        student_id: Number(r.student_id),
        career_id: Number(r.career_id),
        match_score: Number(r.match_score),
        ai_summary: r.ai_summary ? String(r.ai_summary) : null,
        predicted_at: toIso(r.predicted_at),
        career_name: String(r.career_name),
        domain: String(r.domain),
        avg_salary_usd: Number(r.avg_salary_usd),
        demand_level: r.demand_level as DemandLevel,
        student_code: String(r.student_code),
        full_name: String(r.full_name),
        dept_code: String(r.dept_code),
      })),
    };
  }

  // Demo Store Analytics
  const store = getDemoStore();
  const studentAccounts = store.students.filter((s) => s.role === "student");
  const activeStudents = studentAccounts.filter((s) => s.is_active);
  const avgCgpa =
    activeStudents.length > 0
      ? round2(activeStudents.reduce((a, b) => a + b.cgpa, 0) / activeStudents.length)
      : 0;
  const avgMatchScore =
    store.predictions.length > 0
      ? round2(
          store.predictions.reduce((a, b) => a + b.match_score, 0) /
            store.predictions.length
        )
      : 0;

  const departmentStats: DepartmentCareerStat[] = store.departments
    .map((d) => {
      const deptStudents = studentAccounts.filter((s) => s.dept_id === d.dept_id);
      const deptPreds = store.predictions.filter((p) =>
        deptStudents.some((s) => s.student_id === p.student_id)
      );
      return {
        dept_code: d.dept_code,
        dept_name: d.dept_name,
        total_students: deptStudents.length,
        avg_dept_cgpa:
          deptStudents.length > 0
            ? round2(deptStudents.reduce((a, s) => a + s.cgpa, 0) / deptStudents.length)
            : null,
        total_predictions: deptPreds.length,
        avg_match_score:
          deptPreds.length > 0
            ? round2(
                deptPreds.reduce((a, p) => a + p.match_score, 0) / deptPreds.length
              )
            : null,
      };
    })
    .sort((a, b) => b.total_predictions - a.total_predictions || b.total_students - a.total_students);

  const careerPopularity = store.careerPaths
    .map((cp) => {
      const preds = store.predictions.filter((p) => p.career_id === cp.career_id);
      return {
        career_id: cp.career_id,
        career_name: cp.career_name,
        domain: cp.domain,
        prediction_count: preds.length,
        avg_match_score:
          preds.length > 0
            ? round2(preds.reduce((a, p) => a + p.match_score, 0) / preds.length)
            : null,
      };
    })
    .sort((a, b) => b.prediction_count - a.prediction_count || (b.avg_match_score ?? 0) - (a.avg_match_score ?? 0));

  const bandMap = new Map<string, number[]>();
  for (const p of store.predictions) {
    const band = getConfidenceBand(p.match_score).label;
    const arr = bandMap.get(band) ?? [];
    arr.push(p.match_score);
    bandMap.set(band, arr);
  }
  const confidenceBands = Array.from(bandMap.entries())
    .map(([confidence_band, scores]) => ({
      confidence_band,
      total_predictions: scores.length,
      avg_band_score: round2(scores.reduce((a, b) => a + b, 0) / scores.length),
    }))
    .sort((a, b) => b.avg_band_score - a.avg_band_score);

  const tierMap = new Map<string, number>();
  for (const s of studentAccounts) {
    const label = getAcademicTier(s.cgpa).label;
    tierMap.set(label, (tierMap.get(label) ?? 0) + 1);
  }
  const academicTiers = Array.from(tierMap.entries()).map(
    ([academic_tier, student_count]) => ({ academic_tier, student_count })
  );

  const predictedStudentIds = new Set(store.predictions.map((p) => p.student_id));
  const unpredictedStudents = activeStudents
    .filter((s) => !predictedStudentIds.has(s.student_id))
    .map((s) => {
      const d = store.departments.find((dp) => dp.dept_id === s.dept_id)!;
      return {
        student_id: s.student_id,
        student_code: s.student_code,
        full_name: s.full_name,
        dept_code: d.dept_code,
        semester: s.semester,
        cgpa: s.cgpa,
      };
    });

  const usedTechIds = new Set(store.studentTechnologies.map((st) => st.tech_id));
  const unusedTechnologies = store.technologies.filter(
    (t) => !usedTechIds.has(t.tech_id)
  );

  const recentPredictions = [...store.predictions]
    .sort(
      (a, b) =>
        new Date(b.predicted_at).getTime() - new Date(a.predicted_at).getTime() ||
        b.prediction_id - a.prediction_id
    )
    .slice(0, 10)
    .map((p) => {
      const s = store.students.find((st) => st.student_id === p.student_id)!;
      const d = store.departments.find((dp) => dp.dept_id === s.dept_id)!;
      const cp = store.careerPaths.find((c) => c.career_id === p.career_id)!;
      return {
        ...p,
        career_name: cp.career_name,
        domain: cp.domain,
        avg_salary_usd: cp.avg_salary_usd,
        demand_level: cp.demand_level,
        student_code: s.student_code,
        full_name: s.full_name,
        dept_code: d.dept_code,
      };
    });

  return {
    dbStatus,
    tableCounts,
    totals: {
      active_students: activeStudents.length,
      total_students: studentAccounts.length,
      total_careers: store.careerPaths.length,
      total_predictions: store.predictions.length,
      avg_cgpa: avgCgpa,
      avg_match_score: avgMatchScore,
      unpredicted_students: unpredictedStudents.length,
    },
    departmentStats,
    careerPopularity,
    confidenceBands,
    academicTiers,
    unpredictedStudents,
    unusedTechnologies,
    recentPredictions,
  };
}

// ============================================================================
// ADMIN CATALOG CRUD
// ============================================================================

export async function createCareer(input: {
  career_name: string;
  domain: string;
  avg_salary_usd: number;
  demand_level: DemandLevel;
  description: string;
  requirements?: Array<{ skill_id: number; required_score: number; weight: number }>;
}): Promise<CareerWithRequirements> {
  const { pool } = await getDbContext();
  if (pool) {
    const tx = new sql.Transaction(pool);
    await tx.begin();
    try {
      const ins = await tx
        .request()
        .input("career_name", sql.NVarChar(100), input.career_name.trim())
        .input("domain", sql.NVarChar(60), input.domain.trim())
        .input("avg_salary_usd", sql.Int, input.avg_salary_usd)
        .input("demand_level", sql.NVarChar(20), input.demand_level)
        .input("description", sql.NVarChar(300), input.description.trim())
        .query(`
          INSERT INTO dbo.Career_Paths (career_name, domain, avg_salary_usd, demand_level, description)
          OUTPUT INSERTED.career_id
          VALUES (@career_name, @domain, @avg_salary_usd, @demand_level, @description)
        `);
      const careerId = Number(ins.recordset[0].career_id);
      for (const req of input.requirements ?? []) {
        await tx
          .request()
          .input("career_id", sql.Int, careerId)
          .input("skill_id", sql.Int, req.skill_id)
          .input("required_score", sql.Decimal(4, 2), req.required_score)
          .input("weight", sql.Decimal(3, 2), req.weight)
          .query(`
            INSERT INTO dbo.Career_Skill_Requirements (career_id, skill_id, required_score, weight)
            VALUES (@career_id, @skill_id, @required_score, @weight)
          `);
      }
      await tx.commit();
      const all = await getCareers();
      return all.find((c) => c.career_id === careerId)!;
    } catch (err) {
      await tx.rollback();
      throw new RepositoryError(
        err instanceof Error ? err.message : "Failed to create career.",
        400
      );
    }
  }

  const store = getDemoStore();
  if (
    store.careerPaths.some(
      (c) => c.career_name.toLowerCase() === input.career_name.trim().toLowerCase()
    )
  ) {
    throw new RepositoryError("Career path name already exists.", 409);
  }
  const careerId = store.nextIds.careerPath++;
  store.careerPaths.push({
    career_id: careerId,
    career_name: input.career_name.trim(),
    domain: input.domain.trim(),
    avg_salary_usd: input.avg_salary_usd,
    demand_level: input.demand_level,
    description: input.description.trim(),
  });
  for (const req of input.requirements ?? []) {
    store.careerSkillRequirements.push({
      career_id: careerId,
      skill_id: req.skill_id,
      required_score: round2(req.required_score),
      weight: round2(req.weight),
    });
  }
  const all = await getCareers();
  return all.find((c) => c.career_id === careerId)!;
}

export async function updateCareer(
  careerId: number,
  input: {
    career_name: string;
    domain: string;
    avg_salary_usd: number;
    demand_level: DemandLevel;
    description: string;
    requirements?: Array<{ skill_id: number; required_score: number; weight: number }>;
  }
): Promise<CareerWithRequirements> {
  const { pool } = await getDbContext();
  if (pool) {
    const tx = new sql.Transaction(pool);
    await tx.begin();
    try {
      const upd = await tx
        .request()
        .input("career_id", sql.Int, careerId)
        .input("career_name", sql.NVarChar(100), input.career_name.trim())
        .input("domain", sql.NVarChar(60), input.domain.trim())
        .input("avg_salary_usd", sql.Int, input.avg_salary_usd)
        .input("demand_level", sql.NVarChar(20), input.demand_level)
        .input("description", sql.NVarChar(300), input.description.trim())
        .query(`
          UPDATE dbo.Career_Paths
          SET career_name = @career_name, domain = @domain, avg_salary_usd = @avg_salary_usd,
              demand_level = @demand_level, description = @description
          WHERE career_id = @career_id
        `);
      if (upd.rowsAffected[0] === 0) {
        throw new RepositoryError("Career path not found.", 404);
      }
      if (input.requirements) {
        await tx
          .request()
          .input("career_id", sql.Int, careerId)
          .query("DELETE FROM dbo.Career_Skill_Requirements WHERE career_id = @career_id");
        for (const req of input.requirements) {
          await tx
            .request()
            .input("career_id", sql.Int, careerId)
            .input("skill_id", sql.Int, req.skill_id)
            .input("required_score", sql.Decimal(4, 2), req.required_score)
            .input("weight", sql.Decimal(3, 2), req.weight)
            .query(`
              INSERT INTO dbo.Career_Skill_Requirements (career_id, skill_id, required_score, weight)
              VALUES (@career_id, @skill_id, @required_score, @weight)
            `);
        }
      }
      await tx.commit();
      const all = await getCareers();
      return all.find((c) => c.career_id === careerId)!;
    } catch (err) {
      await tx.rollback();
      if (err instanceof RepositoryError) throw err;
      throw new RepositoryError(
        err instanceof Error ? err.message : "Failed to update career.",
        400
      );
    }
  }

  const store = getDemoStore();
  const cp = store.careerPaths.find((c) => c.career_id === careerId);
  if (!cp) throw new RepositoryError("Career path not found.", 404);
  cp.career_name = input.career_name.trim();
  cp.domain = input.domain.trim();
  cp.avg_salary_usd = input.avg_salary_usd;
  cp.demand_level = input.demand_level;
  cp.description = input.description.trim();

  if (input.requirements) {
    store.careerSkillRequirements = store.careerSkillRequirements.filter(
      (r) => r.career_id !== careerId
    );
    for (const req of input.requirements) {
      store.careerSkillRequirements.push({
        career_id: careerId,
        skill_id: req.skill_id,
        required_score: round2(req.required_score),
        weight: round2(req.weight),
      });
    }
  }
  const all = await getCareers();
  return all.find((c) => c.career_id === careerId)!;
}

export async function deleteCareer(careerId: number): Promise<void> {
  const { pool } = await getDbContext();
  if (pool) {
    const dep = await pool
      .request()
      .input("career_id", sql.Int, careerId)
      .query("SELECT COUNT(*) AS cnt FROM dbo.Predictions WHERE career_id = @career_id");
    if (Number(dep.recordset[0].cnt) > 0) {
      throw new RepositoryError(
        "Cannot delete career path because predictions reference it (FK_Predictions_Careers).",
        409
      );
    }
    const del = await pool
      .request()
      .input("career_id", sql.Int, careerId)
      .query("DELETE FROM dbo.Career_Paths WHERE career_id = @career_id");
    if (del.rowsAffected[0] === 0) {
      throw new RepositoryError("Career path not found.", 404);
    }
    return;
  }

  const store = getDemoStore();
  if (store.predictions.some((p) => p.career_id === careerId)) {
    throw new RepositoryError(
      "Cannot delete career path because predictions reference it (FK_Predictions_Careers).",
      409
    );
  }
  const before = store.careerPaths.length;
  store.careerPaths = store.careerPaths.filter((c) => c.career_id !== careerId);
  if (store.careerPaths.length === before) {
    throw new RepositoryError("Career path not found.", 404);
  }
  store.careerSkillRequirements = store.careerSkillRequirements.filter(
    (r) => r.career_id !== careerId
  );
}

export async function createSkill(input: {
  skill_name: string;
  category: string;
  description: string;
}): Promise<Skill> {
  const { pool } = await getDbContext();
  if (pool) {
    const ins = await pool
      .request()
      .input("skill_name", sql.NVarChar(80), input.skill_name.trim())
      .input("category", sql.NVarChar(50), input.category.trim())
      .input("description", sql.NVarChar(255), input.description.trim())
      .query(`
        INSERT INTO dbo.Skills (skill_name, category, description)
        OUTPUT INSERTED.skill_id, INSERTED.skill_name, INSERTED.category, INSERTED.description
        VALUES (@skill_name, @category, @description)
      `);
    return ins.recordset[0];
  }
  const store = getDemoStore();
  if (
    store.skills.some(
      (s) => s.skill_name.toLowerCase() === input.skill_name.trim().toLowerCase()
    )
  ) {
    throw new RepositoryError("Skill already exists.", 409);
  }
  const skill: Skill = {
    skill_id: store.nextIds.skill++,
    skill_name: input.skill_name.trim(),
    category: input.category.trim(),
    description: input.description.trim(),
  };
  store.skills.push(skill);
  return skill;
}

export async function deleteSkill(skillId: number): Promise<void> {
  const { pool } = await getDbContext();
  if (pool) {
    const del = await pool
      .request()
      .input("skill_id", sql.Int, skillId)
      .query("DELETE FROM dbo.Skills WHERE skill_id = @skill_id");
    if (del.rowsAffected[0] === 0) throw new RepositoryError("Skill not found.", 404);
    return;
  }
  const store = getDemoStore();
  const before = store.skills.length;
  store.skills = store.skills.filter((s) => s.skill_id !== skillId);
  if (store.skills.length === before) throw new RepositoryError("Skill not found.", 404);
  store.studentSkills = store.studentSkills.filter((ss) => ss.skill_id !== skillId);
  store.careerSkillRequirements = store.careerSkillRequirements.filter(
    (r) => r.skill_id !== skillId
  );
  store.learningResources = store.learningResources.filter((lr) => lr.skill_id !== skillId);
}

export async function createTechnology(input: {
  tech_name: string;
  tech_type: TechType;
}): Promise<Technology> {
  const { pool } = await getDbContext();
  if (pool) {
    const ins = await pool
      .request()
      .input("tech_name", sql.NVarChar(80), input.tech_name.trim())
      .input("tech_type", sql.NVarChar(30), input.tech_type)
      .query(`
        INSERT INTO dbo.Technologies (tech_name, tech_type)
        OUTPUT INSERTED.tech_id, INSERTED.tech_name, INSERTED.tech_type
        VALUES (@tech_name, @tech_type)
      `);
    return ins.recordset[0];
  }
  const store = getDemoStore();
  if (
    store.technologies.some(
      (t) => t.tech_name.toLowerCase() === input.tech_name.trim().toLowerCase()
    )
  ) {
    throw new RepositoryError("Technology already exists.", 409);
  }
  const tech: Technology = {
    tech_id: store.nextIds.technology++,
    tech_name: input.tech_name.trim(),
    tech_type: input.tech_type,
  };
  store.technologies.push(tech);
  return tech;
}

export async function deleteTechnology(techId: number): Promise<void> {
  const { pool } = await getDbContext();
  if (pool) {
    const del = await pool
      .request()
      .input("tech_id", sql.Int, techId)
      .query("DELETE FROM dbo.Technologies WHERE tech_id = @tech_id");
    if (del.rowsAffected[0] === 0) {
      throw new RepositoryError("Technology not found.", 404);
    }
    return;
  }
  const store = getDemoStore();
  const before = store.technologies.length;
  store.technologies = store.technologies.filter((t) => t.tech_id !== techId);
  if (store.technologies.length === before) {
    throw new RepositoryError("Technology not found.", 404);
  }
  store.studentTechnologies = store.studentTechnologies.filter(
    (st) => st.tech_id !== techId
  );
}

export async function createCourse(input: {
  course_code: string;
  course_name: string;
  category: string;
  credit_hours: number;
}): Promise<Course> {
  const { pool } = await getDbContext();
  if (pool) {
    const ins = await pool
      .request()
      .input("course_code", sql.NVarChar(20), input.course_code.trim().toUpperCase())
      .input("course_name", sql.NVarChar(120), input.course_name.trim())
      .input("category", sql.NVarChar(50), input.category.trim())
      .input("credit_hours", sql.Int, input.credit_hours)
      .query(`
        INSERT INTO dbo.Courses (course_code, course_name, category, credit_hours)
        OUTPUT INSERTED.course_id, INSERTED.course_code, INSERTED.course_name, INSERTED.category, INSERTED.credit_hours
        VALUES (@course_code, @course_name, @category, @credit_hours)
      `);
    return ins.recordset[0];
  }
  const store = getDemoStore();
  const code = input.course_code.trim().toUpperCase();
  if (store.courses.some((c) => c.course_code === code)) {
    throw new RepositoryError("Course code already exists.", 409);
  }
  const course: Course = {
    course_id: store.nextIds.course++,
    course_code: code,
    course_name: input.course_name.trim(),
    category: input.category.trim(),
    credit_hours: input.credit_hours,
  };
  store.courses.push(course);
  return course;
}

export async function deleteCourse(courseId: number): Promise<void> {
  const { pool } = await getDbContext();
  if (pool) {
    const del = await pool
      .request()
      .input("course_id", sql.Int, courseId)
      .query("DELETE FROM dbo.Courses WHERE course_id = @course_id");
    if (del.rowsAffected[0] === 0) throw new RepositoryError("Course not found.", 404);
    return;
  }
  const store = getDemoStore();
  const before = store.courses.length;
  store.courses = store.courses.filter((c) => c.course_id !== courseId);
  if (store.courses.length === before) throw new RepositoryError("Course not found.", 404);
  store.studentCourses = store.studentCourses.filter((sc) => sc.course_id !== courseId);
}

export async function createLearningResource(input: {
  skill_id: number;
  title: string;
  platform: string;
  difficulty: DifficultyLevel;
  resource_url: string;
}): Promise<LearningResourceDetail> {
  const { pool } = await getDbContext();
  if (pool) {
    const ins = await pool
      .request()
      .input("skill_id", sql.Int, input.skill_id)
      .input("title", sql.NVarChar(150), input.title.trim())
      .input("platform", sql.NVarChar(60), input.platform.trim())
      .input("difficulty", sql.NVarChar(20), input.difficulty)
      .input("resource_url", sql.NVarChar(255), input.resource_url.trim())
      .query(`
        INSERT INTO dbo.Learning_Resources (skill_id, title, platform, difficulty, resource_url)
        OUTPUT INSERTED.resource_id
        VALUES (@skill_id, @title, @platform, @difficulty, @resource_url)
      `);
    const id = Number(ins.recordset[0].resource_id);
    const all = await getAllLearningResources();
    return all.find((r) => r.resource_id === id)!;
  }
  const store = getDemoStore();
  if (!store.skills.some((s) => s.skill_id === input.skill_id)) {
    throw new RepositoryError("Skill not found.", 404);
  }
  const id = store.nextIds.learningResource++;
  store.learningResources.push({
    resource_id: id,
    skill_id: input.skill_id,
    title: input.title.trim(),
    platform: input.platform.trim(),
    difficulty: input.difficulty,
    resource_url: input.resource_url.trim(),
  });
  const all = await getAllLearningResources();
  return all.find((r) => r.resource_id === id)!;
}

export async function deleteLearningResource(resourceId: number): Promise<void> {
  const { pool } = await getDbContext();
  if (pool) {
    const del = await pool
      .request()
      .input("resource_id", sql.Int, resourceId)
      .query("DELETE FROM dbo.Learning_Resources WHERE resource_id = @resource_id");
    if (del.rowsAffected[0] === 0) {
      throw new RepositoryError("Learning resource not found.", 404);
    }
    return;
  }
  const store = getDemoStore();
  const before = store.learningResources.length;
  store.learningResources = store.learningResources.filter(
    (r) => r.resource_id !== resourceId
  );
  if (store.learningResources.length === before) {
    throw new RepositoryError("Learning resource not found.", 404);
  }
}
