import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-response";
import { requireAuth } from "@/lib/auth";
import { deletePrediction } from "@/lib/db/repository";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ predictionId: string }> }
) {
  try {
    const session = await requireAuth();
    const { predictionId } = await context.params;
    const id = Number(predictionId);
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json(
        { error: "Invalid predictionId" },
        { status: 400 }
      );
    }
    await deletePrediction(session.studentId, id, session.role === "admin");
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
