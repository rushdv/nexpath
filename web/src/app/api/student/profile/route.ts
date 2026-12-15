import { NextResponse } from "next/server";
import { z } from "zod";
import { handleApiError } from "@/lib/api-response";
import { requireAuth } from "@/lib/auth";
import { updateStudentProfile } from "@/lib/db/repository";

const profileSchema = z.object({
  full_name: z.string().trim().min(2).max(100),
  cgpa: z.coerce.number().min(0).max(4),
  semester: z.coerce.number().int().min(1).max(12),
  dept_id: z.coerce.number().int().positive(),
});

export async function PATCH(request: Request) {
  try {
    const session = await requireAuth();
    const body = profileSchema.parse(await request.json());
    const user = await updateStudentProfile(session.studentId, body);
    return NextResponse.json({ user });
  } catch (err) {
    return handleApiError(err);
  }
}
