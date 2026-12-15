import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-response";
import { requireAuth } from "@/lib/auth";
import { deleteStudentSkill, getStudentSkills } from "@/lib/db/repository";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ skillId: string }> }
) {
  try {
    const session = await requireAuth();
    const { skillId } = await context.params;
    const id = Number(skillId);
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: "Invalid skillId" }, { status: 400 });
    }
    await deleteStudentSkill(session.studentId, id);
    const skills = await getStudentSkills(session.studentId);
    return NextResponse.json({ skills });
  } catch (err) {
    return handleApiError(err);
  }
}
