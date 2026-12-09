import { Prisma } from "@prisma/client";
import { mediaSchema } from "@/lib/validation";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

type RouteContext = { params: Promise<{ id: string }> };

export async function PUT(request: Request, context: RouteContext) {
  const user = await requireAdmin();
  if (!user) return Response.json({ error: "Unauthorized." }, { status: 401 });
  const { id } = await context.params;
  const parsed = mediaSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "Check the media item fields.", details: parsed.error.flatten() }, { status: 400 });
  }
  try {
    const current = await prisma.mediaItem.findUnique({ where: { id }, select: { publishedAt: true } });
    if (!current) return Response.json({ error: "Media item not found." }, { status: 404 });
    await prisma.mediaItem.update({
      where: { id },
      data: {
        ...parsed.data,
        imageUrl: parsed.data.imageUrl || null,
        publishedAt: parsed.data.status === "PUBLISHED" ? current.publishedAt ?? new Date() : null,
      },
    });
    return Response.json({ success: true });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return Response.json({ error: "A media item with that slug already exists." }, { status: 409 });
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return Response.json({ error: "Media item not found." }, { status: 404 });
    }
    console.error("Media item update failed", error);
    return Response.json({ error: "The media item could not be updated." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const user = await requireAdmin();
  if (!user) return Response.json({ error: "Unauthorized." }, { status: 401 });
  const { id } = await context.params;
  try {
    await prisma.mediaItem.delete({ where: { id } });
    return new Response(null, { status: 204 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return Response.json({ error: "Media item not found." }, { status: 404 });
    }
    console.error("Media item deletion failed", error);
    return Response.json({ error: "The media item could not be deleted." }, { status: 500 });
  }
}
