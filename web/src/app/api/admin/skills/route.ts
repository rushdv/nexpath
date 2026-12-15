import { NextResponse } from "next/server";
import { z } from "zod";
import { handleApiError } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { createSkill } from "@/lib/db/repository";

const skillSchema = z.object({
  skill_name: z.string().trim().min(2).max(80),
  category: z.string().trim().min(2).max(50),
  description: z.string().trim().min(5).max(255),
});

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = skillSchema.parse(await request.json());
    const skill = await createSkill(body);
    return NextResponse.json({ skill }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
