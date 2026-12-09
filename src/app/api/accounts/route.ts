import { Prisma, UserRole } from "@prisma/client";
import { hash } from "bcryptjs";
import { memberRegistrationSchema } from "@/lib/validation";
import { consumeRateLimitKey, enforceRateLimit } from "@/lib/rate-limit";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  let rateLimitResponse: Response | null;
  try {
    rateLimitResponse = await enforceRateLimit(request, "member-signup", 5, 60 * 60 * 1000);
    if (rateLimitResponse) return rateLimitResponse;
  } catch (error) {
    console.error("Member registration rate limit check failed", error);
    return Response.json({ error: "Account registration is temporarily unavailable." }, { status: 503 });
  }

  const body = await request.json().catch(() => null);
  const parsed = memberRegistrationSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message ?? "Check your account details." },
      { status: 400 },
    );
  }

  try {
    const retryAfter = await consumeRateLimitKey(`member-signup:${parsed.data.email}`, 5, 60 * 60 * 1000);
    if (retryAfter !== null) {
      return Response.json(
        { error: "Too many registration attempts. Please try again later." },
        { status: 429, headers: { "Retry-After": String(retryAfter) } },
      );
    }

    const existing = await prisma.user.findUnique({
      where: { email: parsed.data.email },
      select: { id: true },
    });
    if (existing) {
      return Response.json({ error: "An account with this email already exists." }, { status: 409 });
    }

    const passwordHash = await hash(parsed.data.password, 12);
    await prisma.user.create({
      data: {
        name: parsed.data.name,
        email: parsed.data.email,
        passwordHash,
        role: UserRole.MEMBER,
      },
    });

    return Response.json(
      { message: "Your account is ready. Sign in to share an idea for admin review." },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return Response.json({ error: "An account with this email already exists." }, { status: 409 });
    }
    console.error("Member registration failed", error);
    return Response.json({ error: "Account registration failed. Please try again later." }, { status: 500 });
  }
}
