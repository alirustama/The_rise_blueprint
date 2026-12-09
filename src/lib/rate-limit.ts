import "server-only";
import { createHash } from "node:crypto";
import { prisma } from "@/lib/prisma";

export async function consumeRateLimitKey(
  rawKey: string,
  limit = 5,
  windowMs = 60 * 60 * 1000,
) {
  const key = createHash("sha256").update(rawKey).digest("hex");
  const now = new Date();
  const resetAt = new Date(now.getTime() + windowMs);

  const [bucket] = await prisma.$queryRaw<{ count: number }[]>`
    INSERT INTO "RateLimitBucket" ("key", "count", "resetAt", "updatedAt")
    VALUES (${key}, 1, ${resetAt}, ${now})
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE
        WHEN "RateLimitBucket"."resetAt" <= EXCLUDED."updatedAt" THEN 1
        ELSE "RateLimitBucket"."count" + 1
      END,
      "resetAt" = CASE
        WHEN "RateLimitBucket"."resetAt" <= EXCLUDED."updatedAt" THEN EXCLUDED."resetAt"
        ELSE "RateLimitBucket"."resetAt"
      END,
      "updatedAt" = EXCLUDED."updatedAt"
    RETURNING "count"
  `;

  if (bucket.count > limit) {
    return Math.ceil(windowMs / 1000);
  }
  return null;
}

export async function enforceRateLimit(
  request: Request,
  route: string,
  limit = 5,
  windowMs = 60 * 60 * 1000,
) {
  const forwardedFor = request.headers.get("x-forwarded-for");
  const address = request.headers.get("x-real-ip") || forwardedFor?.split(",")[0]?.trim() || "unknown";
  const retryAfter = await consumeRateLimitKey(`${route}:${address}`, limit, windowMs);
  if (retryAfter !== null) {
    return Response.json(
      { error: "Too many requests. Please try again later." },
      { status: 429, headers: { "Retry-After": String(retryAfter) } },
    );
  }

  return null;
}
