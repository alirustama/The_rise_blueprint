import "server-only";
import { ArticleStatus, Pillar, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export const articleCardInclude = {
  category: { select: { name: true, slug: true, pillar: true } },
  author: { select: { name: true } },
  tags: { include: { tag: { select: { name: true, slug: true } } } },
} satisfies Prisma.ArticleInclude;

export type ArticleCardData = Prisma.ArticleGetPayload<{
  include: typeof articleCardInclude;
}>;

export async function searchArticles({
  query,
  categorySlug,
  pillar,
  page = 1,
  pageSize = 9,
  featured,
}: {
  query?: string;
  categorySlug?: string;
  pillar?: Pillar;
  page?: number;
  pageSize?: number;
  featured?: boolean;
}) {
  const where: Prisma.ArticleWhereInput = {
    status: ArticleStatus.PUBLISHED,
    publishedAt: { lte: new Date() },
    ...(featured === undefined ? {} : { featured }),
    ...(categorySlug || pillar
      ? { category: { ...(categorySlug ? { slug: categorySlug } : {}), ...(pillar ? { pillar } : {}) } }
      : {}),
    ...(query
      ? {
          OR: [
            { title: { contains: query, mode: "insensitive" } },
            { description: { contains: query, mode: "insensitive" } },
            { content: { contains: query, mode: "insensitive" } },
            { tags: { some: { tag: { name: { contains: query, mode: "insensitive" } } } } },
          ],
        }
      : {}),
  };

  const [articles, total] = await prisma.$transaction([
    prisma.article.findMany({
      where,
      include: articleCardInclude,
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.article.count({ where }),
  ]);

  return { articles, total, page, pageSize, pageCount: Math.ceil(total / pageSize) };
}

export async function getFeaturedArticles() {
  return prisma.article.findMany({
    where: {
      status: ArticleStatus.PUBLISHED,
      featured: true,
      publishedAt: { lte: new Date() },
    },
    include: articleCardInclude,
    orderBy: { publishedAt: "desc" },
    take: 3,
  });
}
