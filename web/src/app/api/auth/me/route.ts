import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-response";
import { getSession } from "@/lib/auth";
import { getHealthStatus, getPublicStudentById } from "@/lib/db/repository";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getSession();
    const { dbStatus } = await getHealthStatus();
    if (!session) {
      return NextResponse.json({ user: null, dbStatus });
    }
    const user = await getPublicStudentById(session.studentId);
    if (!user || !user.is_active) {
      return NextResponse.json({ user: null, dbStatus });
    }
    return NextResponse.json({ user, dbStatus });
  } catch (err) {
    return handleApiError(err);
  }
}
