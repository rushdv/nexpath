import { NextResponse } from "next/server";
import { z } from "zod";
import { handleApiError } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import {
  createLearningResource,
  getAllLearningResources,
} from "@/lib/db/repository";

export const dynamic = "force-dynamic";

const resourceSchema = z.object({
  skill_id: z.coerce.number().int().positive(),
  title: z.string().trim().min(3).max(150),
  platform: z.string().trim().min(2).max(60),
  difficulty: z.enum(["Beginner", "Intermediate", "Advanced"]),
  resource_url: z.string().trim().url().max(255),
});

export async function GET() {
  try {
    await requireAdmin();
    const resources = await getAllLearningResources();
    return NextResponse.json({ resources });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = resourceSchema.parse(await request.json());
    const resource = await createLearningResource(body);
    return NextResponse.json({ resource }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
