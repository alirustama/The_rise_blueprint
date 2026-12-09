import { MediaType, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!process.env.DATABASE_URL) {
    return Response.json({ error: "The media library is unavailable until PostgreSQL is configured." }, { status: 503 });
  }
  const { searchParams } = new URL(request.url);
  const typeValue = searchParams.get("type");
  const type = Object.values(MediaType).find((value) => value === typeValue);
  try {
    const media = await prisma.mediaItem.findMany({
      where: {
        status: "PUBLISHED",
        publishedAt: { lte: new Date() },
        ...(type ? { mediaType: type } : {}),
      },
      orderBy: { publishedAt: "desc" },
      take: 30,
    });
    return Response.json(media);
  } catch (error) {
    console.error("Media library request failed", error);
    if (error instanceof Prisma.PrismaClientInitializationError) {
      return Response.json({ error: "The media library is temporarily unavailable." }, { status: 503 });
    }
    return Response.json({ error: "The media library request failed." }, { status: 500 });
  }
}
