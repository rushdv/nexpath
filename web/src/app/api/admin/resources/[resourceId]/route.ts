import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { deleteLearningResource } from "@/lib/db/repository";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ resourceId: string }> }
) {
  try {
    await requireAdmin();
    const { resourceId } = await context.params;
    const id = Number(resourceId);
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json(
        { error: "Invalid resourceId" },
        { status: 400 }
      );
    }
    await deleteLearningResource(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
