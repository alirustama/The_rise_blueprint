import { Prisma } from "@prisma/client";
import { randomBytes } from "node:crypto";
import { newsletterSchema } from "@/lib/validation";
import { enforceRateLimit } from "@/lib/rate-limit";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  let rateLimitResponse: Response | null;
  try {
    rateLimitResponse = await enforceRateLimit(request, "newsletter", 5);
  } catch (error) {
    console.error("Newsletter rate limit check failed", error);
    return Response.json({ error: "Newsletter service is temporarily unavailable." }, { status: 503 });
  }
  if (rateLimitResponse) return rateLimitResponse;

  const parsed = newsletterSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message ?? "Enter a valid email and confirm consent." }, { status: 400 });
  }

  try {
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.NODE_ENV === "production" ? "" : new URL(request.url).origin);
    if (!siteUrl) return Response.json({ error: "Newsletter unsubscribe links are not configured." }, { status: 503 });
    const subscriber = await prisma.newsletterSubscriber.upsert({
      where: { email: parsed.data.email },
      create: { email: parsed.data.email, unsubscribeKey: randomBytes(32).toString("base64url") },
      update: {
        status: "SUBSCRIBED",
        unsubscribedAt: null,
        subscribedAt: new Date(),
        consentedAt: new Date(),
      },
      select: { unsubscribeKey: true },
    });
    return Response.json({
      message: "You’re on the list. Thank you for joining us.",
      unsubscribeUrl: `${siteUrl}/unsubscribe/${subscriber.unsubscribeKey}`,
    });
  } catch (error) {
    console.error("Newsletter subscription failed", error);
    if (error instanceof Prisma.PrismaClientInitializationError) {
      return Response.json({ error: "Newsletter service is temporarily unavailable." }, { status: 503 });
    }
    return Response.json({ error: "We couldn’t save your subscription. Please try again." }, { status: 500 });
  }
}
