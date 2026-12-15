import { NextResponse } from "next/server";
import { z } from "zod";
import { handleApiError } from "@/lib/api-response";
import { createSessionCookie, hashPassword } from "@/lib/auth";
import { registerStudent } from "@/lib/db/repository";

const registerSchema = z.object({
  student_code: z.string().trim().min(3).max(20),
  full_name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(120),
  password: z.string().min(6).max(100),
  cgpa: z.coerce.number().min(0).max(4),
  semester: z.coerce.number().int().min(1).max(12),
  dept_id: z.coerce.number().int().positive(),
});

export async function POST(request: Request) {
  try {
    const body = registerSchema.parse(await request.json());
    const password_hash = hashPassword(body.password);
    const created = await registerStudent({
      student_code: body.student_code,
      full_name: body.full_name,
      email: body.email,
      password_hash,
      cgpa: body.cgpa,
      semester: body.semester,
      dept_id: body.dept_id,
    });

    const isHttps =
      request.headers.get("x-forwarded-proto") === "https" ||
      request.url.startsWith("https://");

    await createSessionCookie(
      {
        studentId: created.student_id,
        studentCode: created.student_code,
        email: created.email,
        fullName: created.full_name,
        role: created.role,
      },
      isHttps
    );

    return NextResponse.json({ user: created }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
