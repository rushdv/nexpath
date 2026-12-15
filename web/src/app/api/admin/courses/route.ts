import { NextResponse } from "next/server";
import { z } from "zod";
import { handleApiError } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { createCourse } from "@/lib/db/repository";

const courseSchema = z.object({
  course_code: z.string().trim().min(2).max(20),
  course_name: z.string().trim().min(2).max(120),
  category: z.string().trim().min(2).max(50),
  credit_hours: z.coerce.number().int().min(1).max(6),
});

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = courseSchema.parse(await request.json());
    const course = await createCourse(body);
    return NextResponse.json({ course }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
