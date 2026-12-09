import { auth } from "@/auth";
import { storySchema } from "@/lib/validation";
import { enforceRateLimit } from "@/lib/rate-limit";
import { ImageUploadError, saveUploadedImage } from "@/lib/image-upload";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Sign in to share an idea." }, { status: 401 });
  }
  if (session.user.role !== "MEMBER") {
    return Response.json({ error: "A member account is required to share an idea." }, { status: 403 });
  }

  let rateLimitResponse: Response | null;
  try {
    rateLimitResponse = await enforceRateLimit(request, "story-submission", 3);
  } catch (error) {
    console.error("Story submission rate limit check failed", error);
    return Response.json({ error: "Story submissions are temporarily unavailable." }, { status: 503 });
  }
  if (rateLimitResponse) return rateLimitResponse;

  const form = await request.formData().catch(() => null);
  if (!form) return Response.json({ error: "Invalid story submission." }, { status: 400 });

  const parsed = storySchema.safeParse({
    fullName: session.user.name?.trim() || session.user.email || "",
    email: session.user.email ?? "",
    title: form.get("title"),
    category: form.get("category"),
    description: form.get("description"),
    consent: form.get("consent") === "true",
  });
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message ?? "Check your story details." }, { status: 400 });
  }

  const file = form.get("image");
  let imageUrl: string | undefined;
  if (file instanceof File && file.size > 0) {
    try {
      imageUrl = await saveUploadedImage(file);
    } catch (error) {
      return Response.json(
        { error: error instanceof Error ? error.message : "The image could not be uploaded." },
        { status: error instanceof ImageUploadError ? error.status : 503 },
      );
    }
  }

  try {
    await prisma.storySubmission.create({
      data: {
        ...parsed.data,
        imageUrl: imageUrl ?? null,
        submitterId: session.user.id,
      },
    });
    return Response.json(
      { message: "Your idea has been sent to the admin for review. It will be published only if approved." },
      { status: 201 },
    );
  } catch (error) {
    console.error("Story submission failed", error);
    return Response.json({ error: "We couldn’t save your story. Please try again later." }, { status: 500 });
  }
}
