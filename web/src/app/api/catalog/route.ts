import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-response";
import { getCatalog } from "@/lib/db/repository";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await getCatalog();
    return NextResponse.json(data);
  } catch (err) {
    return handleApiError(err);
  }
}
