import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { getAdminStudents } from "@/lib/db/repository";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireAdmin();
    const students = await getAdminStudents();
    return NextResponse.json({ students });
  } catch (err) {
    return handleApiError(err);
  }
}
