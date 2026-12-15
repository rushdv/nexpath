import { NextResponse } from "next/server";
import { z } from "zod";
import { handleApiError } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { createTechnology } from "@/lib/db/repository";

const techSchema = z.object({
  tech_name: z.string().trim().min(1).max(80),
  tech_type: z.enum(["Language", "Framework", "Tool", "Database", "Cloud"]),
});

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = techSchema.parse(await request.json());
    const technology = await createTechnology(body);
    return NextResponse.json({ technology }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
