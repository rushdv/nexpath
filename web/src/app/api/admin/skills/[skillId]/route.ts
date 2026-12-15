import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { deleteSkill } from "@/lib/db/repository";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ skillId: string }> }
) {
  try {
    await requireAdmin();
    const { skillId } = await context.params;
    const id = Number(skillId);
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: "Invalid skillId" }, { status: 400 });
    }
    await deleteSkill(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
