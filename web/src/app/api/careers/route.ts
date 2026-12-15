import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-response";
import { getSession } from "@/lib/auth";
import { getAllLearningResources, getCareers } from "@/lib/db/repository";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getSession();
    const [careers, resources] = await Promise.all([
      getCareers(session?.studentId),
      getAllLearningResources(),
    ]);
    return NextResponse.json({ careers, resources });
  } catch (err) {
    return handleApiError(err);
  }
}
