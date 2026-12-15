export type UserRole = "student" | "admin";

export type CourseStatus = "Completed" | "In Progress";
export type SkillLevel = "Beginner" | "Intermediate" | "Advanced";
export type TechType = "Language" | "Framework" | "Tool" | "Database" | "Cloud";
export type ExperienceLevel = "Basic" | "Intermediate" | "Proficient";
export type DemandLevel = "Moderate" | "High" | "Very High";
export type DifficultyLevel = "Beginner" | "Intermediate" | "Advanced";

export interface Department {
  dept_id: number;
  dept_code: string;
  dept_name: string;
  faculty_name: string;
}

export interface Student {
  student_id: number;
  student_code: string;
  full_name: string;
  email: string;
  password_hash: string;
  cgpa: number;
  semester: number;
  dept_id: number;
  role: UserRole;
  is_active: boolean;
  created_at: string;
}

export type PublicStudent = Omit<Student, "password_hash"> & {
  dept_code: string;
  dept_name: string;
  faculty_name: string;
};

export interface Course {
  course_id: number;
  course_code: string;
  course_name: string;
  category: string;
  credit_hours: number;
}

export interface StudentCourse {
  student_id: number;
  course_id: number;
  grade: string | null;
  status: CourseStatus;
  completed_semester: number | null;
}

export interface StudentCourseDetail extends StudentCourse {
  course_code: string;
  course_name: string;
  category: string;
  credit_hours: number;
}

export interface Skill {
  skill_id: number;
  skill_name: string;
  category: string;
  description: string;
}

export interface StudentSkill {
  student_id: number;
  skill_id: number;
  proficiency_score: number;
  skill_level: SkillLevel;
  assessed_at: string;
}

export interface StudentSkillDetail extends StudentSkill {
  skill_name: string;
  category: string;
  description: string;
}

export interface Technology {
  tech_id: number;
  tech_name: string;
  tech_type: TechType;
}

export interface StudentTechnology {
  student_id: number;
  tech_id: number;
  experience_level: ExperienceLevel;
  years_used: number;
}

export interface StudentTechnologyDetail extends StudentTechnology {
  tech_name: string;
  tech_type: TechType;
}

export interface CareerPath {
  career_id: number;
  career_name: string;
  domain: string;
  avg_salary_usd: number;
  demand_level: DemandLevel;
  description: string;
}

export interface CareerSkillRequirement {
  career_id: number;
  skill_id: number;
  required_score: number;
  weight: number;
}

export interface CareerSkillRequirementDetail extends CareerSkillRequirement {
  skill_name: string;
  category: string;
}

export interface CareerWithRequirements extends CareerPath {
  requirements: CareerSkillRequirementDetail[];
  resource_count: number;
  prediction_count: number;
  live_match_score?: number;
}

export interface Prediction {
  prediction_id: number;
  student_id: number;
  career_id: number;
  match_score: number;
  ai_summary: string | null;
  predicted_at: string;
}

export interface PredictionDetail extends Prediction {
  career_name: string;
  domain: string;
  avg_salary_usd: number;
  demand_level: DemandLevel;
}

export interface LearningResource {
  resource_id: number;
  skill_id: number;
  title: string;
  platform: string;
  difficulty: DifficultyLevel;
  resource_url: string;
}

export interface LearningResourceDetail extends LearningResource {
  skill_name: string;
  skill_category: string;
}

export interface LiveCareerMatch {
  career_id: number;
  career_name: string;
  domain: string;
  avg_salary_usd: number;
  demand_level: DemandLevel;
  description: string;
  computed_match_pct: number;
  met_count: number;
  total_req_count: number;
  requirements: Array<{
    skill_id: number;
    skill_name: string;
    current_score: number;
    required_score: number;
    weight: number;
    skill_gap: number;
    gap_status: "Requirement Met" | "Gap Detected";
  }>;
}

export interface SkillGapRow {
  skill_id: number;
  skill_name: string;
  category: string;
  current_score: number;
  required_score: number;
  weight: number;
  skill_gap: number;
  gap_status: "Requirement Met" | "Gap Detected";
  resources: LearningResource[];
}

export interface RoadmapPayload {
  career: CareerPath;
  match_score: number;
  prediction: PredictionDetail | null;
  gaps: SkillGapRow[];
  recommended_resources: Array<LearningResourceDetail & { skill_gap: number }>;
}

export interface StudentDashboardRow {
  student_id: number;
  student_code: string;
  full_name: string;
  email: string;
  dept_id: number;
  dept_code: string;
  dept_name: string;
  cgpa: number;
  semester: number;
  role: UserRole;
  is_active: boolean;
  skills_assessed: number;
  technologies_known: number;
  courses_completed: number;
  best_match_score: number | null;
}

export interface DepartmentCareerStat {
  dept_code: string;
  dept_name: string;
  total_students: number;
  avg_dept_cgpa: number | null;
  total_predictions: number;
  avg_match_score: number | null;
}

export interface TableRowCount {
  table_name: string;
  total_rows: number;
  module: string;
}

export interface DbStatus {
  mode: "mssql" | "demo";
  connected: boolean;
  server: string;
  database: string;
  reason?: string;
}

export interface AdminAnalyticsPayload {
  dbStatus: DbStatus;
  tableCounts: TableRowCount[];
  totals: {
    active_students: number;
    total_students: number;
    total_careers: number;
    total_predictions: number;
    avg_cgpa: number;
    avg_match_score: number;
    unpredicted_students: number;
  };
  departmentStats: DepartmentCareerStat[];
  careerPopularity: Array<{
    career_id: number;
    career_name: string;
    domain: string;
    prediction_count: number;
    avg_match_score: number | null;
  }>;
  confidenceBands: Array<{
    confidence_band: string;
    total_predictions: number;
    avg_band_score: number;
  }>;
  academicTiers: Array<{
    academic_tier: string;
    student_count: number;
  }>;
  unpredictedStudents: Array<{
    student_id: number;
    student_code: string;
    full_name: string;
    dept_code: string;
    semester: number;
    cgpa: number;
  }>;
  unusedTechnologies: Technology[];
  recentPredictions: Array<
    PredictionDetail & {
      student_code: string;
      full_name: string;
      dept_code: string;
    }
  >;
}

export interface StudentDashboardPayload {
  dbStatus: DbStatus;
  student: PublicStudent;
  courses: StudentCourseDetail[];
  completedCredits: number;
  skills: StudentSkillDetail[];
  technologies: StudentTechnologyDetail[];
  predictions: PredictionDetail[];
  liveMatches: LiveCareerMatch[];
  topGaps: SkillGapRow[];
}
