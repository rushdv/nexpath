import { NextResponse } from "next/server";
import { z } from "zod";
import { handleApiError } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { deleteCareer, updateCareer } from "@/lib/db/repository";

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

export async function PATCH(
  request: Request,
  context: { params: Promise<{ careerId: string }> }
) {
  try {
    await requireAdmin();
    const { careerId } = await context.params;
    const id = Number(careerId);
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: "Invalid careerId" }, { status: 400 });
    }
    const body = careerSchema.parse(await request.json());
    const career = await updateCareer(id, body);
    return NextResponse.json({ career });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ careerId: string }> }
) {
  try {
    await requireAdmin();
    const { careerId } = await context.params;
    const id = Number(careerId);
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: "Invalid careerId" }, { status: 400 });
    }
    await deleteCareer(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
