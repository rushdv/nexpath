import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-response";
import { requireAuth } from "@/lib/auth";
import { deleteStudentCourse, getStudentCourses } from "@/lib/db/repository";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ courseId: string }> }
) {
  try {
    const session = await requireAuth();
    const { courseId } = await context.params;
    const id = Number(courseId);
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: "Invalid courseId" }, { status: 400 });
    }
    await deleteStudentCourse(session.studentId, id);
    const courses = await getStudentCourses(session.studentId);
    return NextResponse.json({ courses });
  } catch (err) {
    return handleApiError(err);
  }
}
