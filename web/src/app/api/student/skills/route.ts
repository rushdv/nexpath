import { NextResponse } from "next/server";
import { z } from "zod";
import { handleApiError } from "@/lib/api-response";
import { requireAuth } from "@/lib/auth";
import { getStudentSkills, upsertStudentSkill } from "@/lib/db/repository";

const skillSchema = z.object({
  skill_id: z.coerce.number().int().positive(),
  proficiency_score: z.coerce.number().min(1).max(10),
  skill_level: z.enum(["Beginner", "Intermediate", "Advanced"]).optional(),
});

export async function POST(request: Request) {
  try {
    const session = await requireAuth();
    const body = skillSchema.parse(await request.json());
    await upsertStudentSkill(session.studentId, body);
    const skills = await getStudentSkills(session.studentId);
    return NextResponse.json({ skills });
  } catch (err) {
    return handleApiError(err);
  }
}
