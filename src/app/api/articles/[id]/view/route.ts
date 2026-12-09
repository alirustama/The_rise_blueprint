import { ArticleStatus, Prisma } from "@prisma/client";
import { consumeRateLimitKey } from "@/lib/rate-limit";
import { prisma } from "@/lib/prisma";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: RouteContext) {
  const { id } = await context.params;
  const address = request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const retryAfter = await consumeRateLimitKey(`article-view:${address}`, 120, 60 * 60 * 1000);
  if (retryAfter !== null) return new Response(null, { status: 429, headers: { "Retry-After": String(retryAfter) } });

  try {
    const result = await prisma.article.updateMany({
      where: { id, status: ArticleStatus.PUBLISHED, publishedAt: { lte: new Date() } },
      data: { viewCount: { increment: 1 } },
    });
    if (result.count === 0) return Response.json({ error: "Article not found." }, { status: 404 });
    return new Response(null, { status: 204 });
  } catch (error) {
    console.error("Article view tracking failed", error);
    if (error instanceof Prisma.PrismaClientInitializationError) {
      return Response.json({ error: "View tracking is temporarily unavailable." }, { status: 503 });
    }
    return Response.json({ error: "The view could not be recorded." }, { status: 500 });
  }
}
