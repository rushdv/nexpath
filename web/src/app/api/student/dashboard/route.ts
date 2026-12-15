import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-response";
import { requireAuth } from "@/lib/auth";
import { getStudentDashboard } from "@/lib/db/repository";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await requireAuth();
    const data = await getStudentDashboard(session.studentId);
    return NextResponse.json(data);
  } catch (err) {
    return handleApiError(err);
  }
}
