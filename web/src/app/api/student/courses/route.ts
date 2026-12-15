import { NextResponse } from "next/server";
import { z } from "zod";
import { handleApiError } from "@/lib/api-response";
import { requireAuth } from "@/lib/auth";
import { getStudentCourses, upsertStudentCourse } from "@/lib/db/repository";

const courseSchema = z.object({
  course_id: z.coerce.number().int().positive(),
  status: z.enum(["Completed", "In Progress"]),
  grade: z.string().trim().max(5).nullable().optional(),
  completed_semester: z.coerce.number().int().min(1).max(12).nullable().optional(),
});

export async function POST(request: Request) {
  try {
    const session = await requireAuth();
    const body = courseSchema.parse(await request.json());
    await upsertStudentCourse(session.studentId, {
      course_id: body.course_id,
      status: body.status,
      grade: body.status === "In Progress" ? null : body.grade ?? null,
      completed_semester:
        body.status === "In Progress" ? null : body.completed_semester ?? null,
    });
    const courses = await getStudentCourses(session.studentId);
    return NextResponse.json({ courses });
  } catch (err) {
    return handleApiError(err);
  }
}
