import { NextResponse } from "next/server";
import { z } from "zod";
import { handleApiError } from "@/lib/api-response";
import { requireAuth } from "@/lib/auth";
import {
  getStudentTechnologies,
  upsertStudentTechnology,
} from "@/lib/db/repository";

const techSchema = z.object({
  tech_id: z.coerce.number().int().positive(),
  experience_level: z.enum(["Basic", "Intermediate", "Proficient"]),
  years_used: z.coerce.number().min(0).max(30),
});

export async function POST(request: Request) {
  try {
    const session = await requireAuth();
    const body = techSchema.parse(await request.json());
    await upsertStudentTechnology(session.studentId, body);
    const technologies = await getStudentTechnologies(session.studentId);
    return NextResponse.json({ technologies });
  } catch (err) {
    return handleApiError(err);
  }
}
