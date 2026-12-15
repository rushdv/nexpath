import { NextResponse } from "next/server";
import { z } from "zod";
import { handleApiError } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { createCareer } from "@/lib/db/repository";

const requirementSchema = z.object({
  skill_id: z.coerce.number().int().positive(),
  required_score: z.coerce.number().min(1).max(10),
  weight: z.coerce.number().min(0.05).max(1),
});

const careerSchema = z.object({
  career_name: z.string().trim().min(2).max(100),
  domain: z.string().trim().min(2).max(60),
  avg_salary_usd: z.coerce.number().int().positive(),
  demand_level: z.enum(["Moderate", "High", "Very High"]),
  description: z.string().trim().min(5).max(300),
  requirements: z.array(requirementSchema).optional(),
});

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = careerSchema.parse(await request.json());
    const career = await createCareer(body);
    return NextResponse.json({ career }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
