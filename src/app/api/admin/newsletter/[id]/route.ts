import { z } from "zod";
import { Prisma } from "@prisma/client";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

type RouteContext = { params: Promise<{ id: string }> };
const statusSchema = z.object({ status: z.enum(["SUBSCRIBED", "UNSUBSCRIBED"]) });

export async function PATCH(request: Request, context: RouteContext) {
  const user = await requireAdmin();
  if (!user) return Response.json({ error: "Unauthorized." }, { status: 401 });
  const { id } = await context.params;
  const parsed = statusSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Choose a subscription status." }, { status: 400 });
  try {
    const updated = await prisma.newsletterSubscriber.update({
      where: { id },
      data: {
        status: parsed.data.status,
        unsubscribedAt: parsed.data.status === "UNSUBSCRIBED" ? new Date() : null,
        ...(parsed.data.status === "SUBSCRIBED" ? { subscribedAt: new Date() } : {}),
      },
      select: { id: true, status: true },
    });
    return Response.json(updated);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return Response.json({ error: "Subscriber not found." }, { status: 404 });
    }
    console.error("Subscriber update failed", error);
    return Response.json({ error: "The subscription could not be updated." }, { status: 500 });
  }
}
