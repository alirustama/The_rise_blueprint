import { Prisma } from "@prisma/client";
import { categorySchema } from "@/lib/validation";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await requireAdmin();
  if (!user) return Response.json({ error: "Unauthorized." }, { status: 401 });
  const categories = await prisma.category.findMany({ orderBy: [{ pillar: "asc" }, { name: "asc" }] });
  return Response.json(categories);
}

export async function POST(request: Request) {
  const user = await requireAdmin();
  if (!user) return Response.json({ error: "Unauthorized." }, { status: 401 });
  const parsed = categorySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Check the category fields." }, { status: 400 });
  try {
    const category = await prisma.category.create({ data: parsed.data });
    return Response.json(category, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return Response.json({ error: "A category with that name or slug already exists." }, { status: 409 });
    }
    console.error("Category creation failed", error);
    return Response.json({ error: "The category could not be created." }, { status: 500 });
  }
}
