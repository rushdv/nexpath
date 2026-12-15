import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-response";
import { requireAuth } from "@/lib/auth";
import {
  deleteStudentTechnology,
  getStudentTechnologies,
} from "@/lib/db/repository";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ techId: string }> }
) {
  try {
    const session = await requireAuth();
    const { techId } = await context.params;
    const id = Number(techId);
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: "Invalid techId" }, { status: 400 });
    }
    await deleteStudentTechnology(session.studentId, id);
    const technologies = await getStudentTechnologies(session.studentId);
    return NextResponse.json({ technologies });
  } catch (err) {
    return handleApiError(err);
  }
}
