import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-response";
import { getHealthStatus } from "@/lib/db/repository";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await getHealthStatus();
    return NextResponse.json({ ok: true, ...data });
  } catch (err) {
    return handleApiError(err);
  }
}
