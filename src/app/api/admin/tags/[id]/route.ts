import { Prisma } from "@prisma/client";
import { tagSchema } from "@/lib/validation";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

type RouteContext = { params: Promise<{ id: string }> };

export async function PUT(request: Request, context: RouteContext) {
  const user = await requireAdmin();
  if (!user) return Response.json({ error: "Unauthorized." }, { status: 401 });
  const { id } = await context.params;
  const parsed = tagSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Check the tag fields." }, { status: 400 });
  try {
    return Response.json(await prisma.tag.update({ where: { id }, data: parsed.data }));
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return Response.json({ error: "A tag with that name or slug already exists." }, { status: 409 });
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return Response.json({ error: "Tag not found." }, { status: 404 });
    }
    console.error("Tag update failed", error);
    return Response.json({ error: "The tag could not be updated." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const user = await requireAdmin();
  if (!user) return Response.json({ error: "Unauthorized." }, { status: 401 });
  const { id } = await context.params;
  try {
    await prisma.tag.delete({ where: { id } });
    return new Response(null, { status: 204 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return Response.json({ error: "Tag not found." }, { status: 404 });
    }
    console.error("Tag deletion failed", error);
    return Response.json({ error: "The tag could not be deleted." }, { status: 500 });
  }
}
