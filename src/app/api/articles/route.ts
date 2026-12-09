import { NextRequest } from "next/server";
import { Pillar, Prisma } from "@prisma/client";
import { searchArticles } from "@/lib/articles";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  if (!process.env.DATABASE_URL) {
    return Response.json({ error: "Article search is unavailable until PostgreSQL is configured." }, { status: 503 });
  }
  const params = request.nextUrl.searchParams;
  const query = params.get("q")?.trim().slice(0, 100) || undefined;
  const category = params.get("category")?.trim().slice(0, 80) || undefined;
  const page = Math.max(1, Math.min(1000, Number(params.get("page")) || 1));
  const pageSize = Math.max(1, Math.min(30, Number(params.get("pageSize")) || 9));
  const rawPillar = params.get("pillar");
  const pillar = Object.values(Pillar).find((value) => value === rawPillar);
  try {
    const results = await searchArticles({ query, categorySlug: category, pillar, page, pageSize });
    return Response.json(results);
  } catch (error) {
    console.error("Article search failed", error);
    if (error instanceof Prisma.PrismaClientInitializationError) {
      return Response.json({ error: "Article search is temporarily unavailable." }, { status: 503 });
    }
    return Response.json({ error: "Article search failed." }, { status: 500 });
  }
}
