import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { getAdminAnalytics } from "@/lib/db/repository";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireAdmin();
    const data = await getAdminAnalytics();
    return NextResponse.json(data);
  } catch (err) {
    return handleApiError(err);
  }
}
