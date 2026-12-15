import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { deleteTechnology } from "@/lib/db/repository";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ techId: string }> }
) {
  try {
    await requireAdmin();
    const { techId } = await context.params;
    const id = Number(techId);
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: "Invalid techId" }, { status: 400 });
    }
    await deleteTechnology(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
