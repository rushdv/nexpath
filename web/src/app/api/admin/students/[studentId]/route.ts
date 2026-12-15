import { NextResponse } from "next/server";
import { z } from "zod";
import { handleApiError } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { updateAdminStudent } from "@/lib/db/repository";

const updateStudentSchema = z.object({
  is_active: z.boolean().optional(),
  cgpa: z.coerce.number().min(0).max(4).optional(),
  semester: z.coerce.number().int().min(1).max(12).optional(),
  dept_id: z.coerce.number().int().positive().optional(),
  role: z.enum(["student", "admin"]).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ studentId: string }> }
) {
  try {
    await requireAdmin();
    const { studentId } = await context.params;
    const id = Number(studentId);
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: "Invalid studentId" }, { status: 400 });
    }
    const body = updateStudentSchema.parse(await request.json());
    const student = await updateAdminStudent(id, body);
    return NextResponse.json({ student });
  } catch (err) {
    return handleApiError(err);
  }
}
