import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await requireAdmin();
  if (!user) return Response.json({ error: "Unauthorized." }, { status: 401 });
  const subscribers = await prisma.newsletterSubscriber.findMany({
    orderBy: { subscribedAt: "desc" },
    select: { id: true, email: true, status: true, subscribedAt: true, unsubscribedAt: true },
  });
  return Response.json(subscribers);
}
