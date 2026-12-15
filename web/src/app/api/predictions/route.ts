import { NextResponse } from "next/server";
import { z } from "zod";
import { handleApiError } from "@/lib/api-response";
import { requireAuth } from "@/lib/auth";
import {
  createPrediction,
  getLiveMatches,
  getStudentPredictions,
} from "@/lib/db/repository";

export const dynamic = "force-dynamic";

const createPredictionSchema = z.object({
  career_id: z.coerce.number().int().positive(),
});

export async function GET() {
  try {
    const session = await requireAuth();
    const [predictions, liveMatches] = await Promise.all([
      getStudentPredictions(session.studentId),
      getLiveMatches(session.studentId),
    ]);
    return NextResponse.json({ predictions, liveMatches });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireAuth();
    const body = createPredictionSchema.parse(await request.json());
    const prediction = await createPrediction(session.studentId, body.career_id);
    return NextResponse.json({ prediction }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
