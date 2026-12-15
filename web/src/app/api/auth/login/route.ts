import { NextResponse } from "next/server";
import { z } from "zod";
import { handleApiError } from "@/lib/api-response";
import { createSessionCookie, verifyPassword } from "@/lib/auth";
import { getPublicStudentById, getStudentByEmail } from "@/lib/db/repository";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    const body = loginSchema.parse(await request.json());
    const student = await getStudentByEmail(body.email);

    if (!student || !verifyPassword(body.password, student.password_hash)) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    if (!student.is_active) {
      return NextResponse.json(
        {
          error:
            "This account has been deactivated. Contact an administrator.",
        },
        { status: 403 }
      );
    }

    const isHttps =
      request.headers.get("x-forwarded-proto") === "https" ||
      request.url.startsWith("https://");

    await createSessionCookie(
      {
        studentId: student.student_id,
        studentCode: student.student_code,
        email: student.email,
        fullName: student.full_name,
        role: student.role,
      },
      isHttps
    );

    const publicUser = await getPublicStudentById(student.student_id);
    return NextResponse.json({ user: publicUser });
  } catch (err) {
    return handleApiError(err);
  }
}
