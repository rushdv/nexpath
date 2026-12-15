import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-response";
import { requireAuth } from "@/lib/auth";
import { getRoadmap } from "@/lib/db/repository";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const session = await requireAuth();
    const { searchParams } = new URL(request.url);
    const careerIdParam = searchParams.get("careerId");
    const predictionIdParam = searchParams.get("predictionId");

    const careerId = careerIdParam ? Number(careerIdParam) : undefined;
    const predictionId = predictionIdParam ? Number(predictionIdParam) : undefined;

    const roadmap = await getRoadmap(session.studentId, {
      careerId: careerId && Number.isInteger(careerId) ? careerId : undefined,
      predictionId:
        predictionId && Number.isInteger(predictionId) ? predictionId : undefined,
    });
    return NextResponse.json(roadmap);
  } catch (err) {
    return handleApiError(err);
  }
}
