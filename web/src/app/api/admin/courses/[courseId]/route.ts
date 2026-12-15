import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { deleteCourse } from "@/lib/db/repository";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ courseId: string }> }
) {
  try {
    await requireAdmin();
    const { courseId } = await context.params;
    const id = Number(courseId);
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: "Invalid courseId" }, { status: 400 });
    }
    await deleteCourse(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
