import { z } from "zod";
import { Prisma } from "@prisma/client";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

type RouteContext = { params: Promise<{ id: string }> };
const reviewSchema = z.object({ status: z.enum(["APPROVED", "REJECTED"]) });

export async function PATCH(request: Request, context: RouteContext) {
  const user = await requireAdmin();
  if (!user) return Response.json({ error: "Unauthorized." }, { status: 401 });
  const { id } = await context.params;
  const parsed = reviewSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Choose an approval decision." }, { status: 400 });
  try {
    if (parsed.data.status === "APPROVED") {
      const current = await prisma.storySubmission.findUnique({ where: { id }, select: { consent: true } });
      if (!current) return Response.json({ error: "Story not found." }, { status: 404 });
      if (!current.consent) return Response.json({ error: "This story has no recorded publication consent." }, { status: 409 });
    }
    const story = await prisma.storySubmission.update({
      where: { id },
      data: { status: parsed.data.status, reviewedAt: new Date() },
      select: { id: true, status: true },
    });
    return Response.json(story);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return Response.json({ error: "Story not found." }, { status: 404 });
    }
    console.error("Story moderation failed", error);
    return Response.json({ error: "The story could not be reviewed." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const user = await requireAdmin();
  if (!user) return Response.json({ error: "Unauthorized." }, { status: 401 });
  const { id } = await context.params;
  try {
    await prisma.storySubmission.delete({ where: { id } });
    return new Response(null, { status: 204 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return Response.json({ error: "Story not found." }, { status: 404 });
    }
    console.error("Story deletion failed", error);
    return Response.json({ error: "The story could not be deleted." }, { status: 500 });
  }
}
