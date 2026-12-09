import { Prisma } from "@prisma/client";
import { articleSchema } from "@/lib/validation";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const user = await requireAdmin();
  if (!user) return Response.json({ error: "Unauthorized." }, { status: 401 });

  const parsed = articleSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "Check the article fields.", details: parsed.error.flatten() }, { status: 400 });
  }

  const data = parsed.data;
  try {
    const article = await prisma.article.create({
      data: {
        title: data.title,
        slug: data.slug,
        description: data.description,
        content: data.content,
        imageUrl: data.imageUrl || null,
        categoryId: data.categoryId,
        authorId: user.id,
        status: data.status,
        featured: data.featured,
        publishedAt: data.status === "PUBLISHED" ? new Date() : null,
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
      select: { id: true, slug: true },
    });
    return Response.json(article, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return Response.json({ error: "An article or tag with that slug/name already exists." }, { status: 409 });
    }
    console.error("Article creation failed", error);
    return Response.json({ error: "The article could not be created." }, { status: 500 });
  }
}
