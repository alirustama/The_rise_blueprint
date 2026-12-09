import { Prisma } from "@prisma/client";
import { mediaSchema } from "@/lib/validation";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const user = await requireAdmin();
  if (!user) return Response.json({ error: "Unauthorized." }, { status: 401 });
  const parsed = mediaSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "Check the media item fields.", details: parsed.error.flatten() }, { status: 400 });
  }
  try {
    const item = await prisma.mediaItem.create({
      data: {
        ...parsed.data,
        imageUrl: parsed.data.imageUrl || null,
        publishedAt: parsed.data.status === "PUBLISHED" ? new Date() : null,
      },
      select: { id: true },
    });
    return Response.json(item, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return Response.json({ error: "A media item with that slug already exists." }, { status: 409 });
    }
    console.error("Media item creation failed", error);
    return Response.json({ error: "The media item could not be created." }, { status: 500 });
  }
}
