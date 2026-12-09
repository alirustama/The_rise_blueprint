import { Prisma } from "@prisma/client";
import { tagSchema } from "@/lib/validation";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await requireAdmin();
  if (!user) return Response.json({ error: "Unauthorized." }, { status: 401 });
  return Response.json(await prisma.tag.findMany({
    include: { _count: { select: { articles: true } } },
    orderBy: { name: "asc" },
  }));
}

export async function POST(request: Request) {
  const user = await requireAdmin();
  if (!user) return Response.json({ error: "Unauthorized." }, { status: 401 });
  const parsed = tagSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Check the tag fields." }, { status: 400 });
  try {
    return Response.json(await prisma.tag.create({ data: parsed.data }), { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return Response.json({ error: "A tag with that name or slug already exists." }, { status: 409 });
    }
    console.error("Tag creation failed", error);
    return Response.json({ error: "The tag could not be created." }, { status: 500 });
  }
}
