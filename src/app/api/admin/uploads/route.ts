import { requireAdmin } from "@/lib/admin";
import { ImageUploadError, saveUploadedImage } from "@/lib/image-upload";

export async function POST(request: Request) {
  const user = await requireAdmin();
  if (!user) return Response.json({ error: "Unauthorized." }, { status: 401 });
  const form = await request.formData().catch(() => null);
  const file = form?.get("image");
  if (!(file instanceof File)) return Response.json({ error: "Choose an image to upload." }, { status: 400 });
  try {
    const url = await saveUploadedImage(file);
    return Response.json({ url }, { status: 201 });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "The image could not be uploaded." },
      { status: error instanceof ImageUploadError ? error.status : 503 },
    );
  }
}
