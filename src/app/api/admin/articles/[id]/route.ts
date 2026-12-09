import { Prisma } from "@prisma/client";
import { articleSchema } from "@/lib/validation";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

type RouteContext = { params: Promise<{ id: string }> };

export async function PUT(request: Request, context: RouteContext) {
  const user = await requireAdmin();
  if (!user) return Response.json({ error: "Unauthorized." }, { status: 401 });
  const { id } = await context.params;
  const parsed = articleSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "Check the article fields.", details: parsed.error.flatten() }, { status: 400 });
  }

  const data = parsed.data;
  try {
    const current = await prisma.article.findUnique({ where: { id }, select: { publishedAt: true } });
    if (!current) return Response.json({ error: "Article not found." }, { status: 404 });

    await prisma.$transaction(async (transaction) => {
      await transaction.articleTag.deleteMany({ where: { articleId: id } });
      await transaction.article.update({
        where: { id },
        data: {
          title: data.title,
          slug: data.slug,
          description: data.description,
          content: data.content,
          imageUrl: data.imageUrl || null,
          categoryId: data.categoryId,
          status: data.status,
          featured: data.featured,
          publishedAt: data.status === "PUBLISHED" ? current.publishedAt ?? new Date() : null,
          readingTime: Math.max(1, Math.ceil(data.content.split(/\s+/).length / 220)),
          tags: {
            create: data.tagNames.map((name) => ({
              tag: {
                connectOrCreate: {
                  where: { name: name.toLowerCase() },
                  create: {
                    name: name.toLowerCase(),
                    slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
                  },
                },
              },
            })),
          },
        },
      });
    });
    return Response.json({ success: true });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return Response.json({ error: "An article or tag with that slug/name already exists." }, { status: 409 });
    }
    console.error("Article update failed", error);
    return Response.json({ error: "The article could not be updated." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const user = await requireAdmin();
  if (!user) return Response.json({ error: "Unauthorized." }, { status: 401 });
  const { id } = await context.params;
  try {
    await prisma.article.delete({ where: { id } });
    return new Response(null, { status: 204 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return Response.json({ error: "Article not found." }, { status: 404 });
    }
    console.error("Article deletion failed", error);
    return Response.json({ error: "The article could not be deleted." }, { status: 500 });
  }
}
