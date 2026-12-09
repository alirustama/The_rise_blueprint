import { z } from "zod";
import { prisma } from "@/lib/prisma";

const unsubscribeSchema = z.object({ token: z.string().min(1).max(100) });

export async function POST(request: Request) {
  const parsed = unsubscribeSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid unsubscribe link." }, { status: 400 });

  const subscriber = await prisma.newsletterSubscriber.findUnique({
    where: { unsubscribeKey: parsed.data.token },
    select: { id: true, status: true },
  });
  if (!subscriber) return Response.json({ error: "This unsubscribe link is not valid." }, { status: 404 });

  await prisma.newsletterSubscriber.update({
    where: { id: subscriber.id },
    data: { status: "UNSUBSCRIBED", unsubscribedAt: new Date() },
  });
  return Response.json({ message: "You’ve been unsubscribed from The Rise Blueprint newsletter." });
}
