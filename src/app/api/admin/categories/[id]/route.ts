import { Prisma } from "@prisma/client";
import { categorySchema } from "@/lib/validation";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

type RouteContext = { params: Promise<{ id: string }> };

export async function PUT(request: Request, context: RouteContext) {
  const user = await requireAdmin();
  if (!user) return Response.json({ error: "Unauthorized." }, { status: 401 });
  const { id } = await context.params;
  const parsed = categorySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Check the category fields." }, { status: 400 });
  try {
    return Response.json(await prisma.category.update({ where: { id }, data: parsed.data }));
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return Response.json({ error: "A category with that name or slug already exists." }, { status: 409 });
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return Response.json({ error: "Category not found." }, { status: 404 });
    }
    console.error("Category update failed", error);
    return Response.json({ error: "The category could not be updated." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const user = await requireAdmin();
  if (!user) return Response.json({ error: "Unauthorized." }, { status: 401 });
  const { id } = await context.params;
  const category = await prisma.category.findUnique({ where: { id }, select: { id: true, _count: { select: { articles: true } } } });
  if (!category) return Response.json({ error: "Category not found." }, { status: 404 });
  if (category._count.articles > 0) {
    return Response.json({ error: "Move or remove this category’s articles before deleting it." }, { status: 409 });
  }
  try {
    await prisma.category.delete({ where: { id } });
    return new Response(null, { status: 204 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return Response.json({ error: "Category not found." }, { status: 404 });
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
      return Response.json({ error: "This category is in use and cannot be deleted." }, { status: 409 });
    }
    console.error("Category deletion failed", error);
    return Response.json({ error: "The category could not be deleted." }, { status: 500 });
  }
}
