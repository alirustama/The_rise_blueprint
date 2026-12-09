"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

type MediaValues = {
  id?: string;
  title: string;
  slug: string;
  description: string;
  mediaType: "PODCAST" | "VIDEO";
  mediaUrl: string;
  imageUrl: string;
  status: "DRAFT" | "PUBLISHED";
};

const blank: MediaValues = {
  title: "",
  slug: "",
  description: "",
  mediaType: "PODCAST",
  mediaUrl: "",
  imageUrl: "",
  status: "DRAFT",
};

export function AdminMediaForm({ initial }: { initial?: MediaValues }) {
  const router = useRouter();
  const [values, setValues] = useState<MediaValues>(initial ?? blank);
  const [image, setImage] = useState<File | null>(null);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  function update<K extends keyof MediaValues>(key: K, value: MediaValues[K]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function updateTitle(title: string) {
    setValues((current) => ({
      ...current,
      title,
      slug: current.id ? current.slug : title.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
    }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    try {
      let imageUrl = values.imageUrl;
      if (image) {
        const upload = new FormData();
        upload.set("image", image);
        const uploaded = await fetch("/api/admin/uploads", { method: "POST", body: upload });
        const uploadResult = await uploaded.json();
        if (!uploaded.ok) throw new Error(uploadResult.error ?? "Image upload failed.");
        imageUrl = uploadResult.url;
      }

      const response = await fetch(values.id ? `/api/admin/media/${values.id}` : "/api/admin/media", {
        method: values.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, imageUrl }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "The media item could not be saved.");
      router.push("/admin/media");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The media item could not be saved.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="admin-form" onSubmit={submit}>
      <div className="form-two">
        <label className="field">Title<input required minLength={5} maxLength={180} value={values.title} onChange={(event) => updateTitle(event.target.value)} /></label>
        <label className="field">URL slug<input required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" value={values.slug} onChange={(event) => update("slug", event.target.value)} /></label>
      </div>
      <label className="field">Short description<textarea required minLength={20} maxLength={320} value={values.description} onChange={(event) => update("description", event.target.value)} /></label>
      <div className="form-two">
        <label className="field">Format<select value={values.mediaType} onChange={(event) => update("mediaType", event.target.value === "VIDEO" ? "VIDEO" : "PODCAST")}><option value="PODCAST">Podcast</option><option value="VIDEO">Video</option></select></label>
        <label className="field">Listen/watch URL<input type="url" required maxLength={2048} value={values.mediaUrl} onChange={(event) => update("mediaUrl", event.target.value)} placeholder="https://…" /></label>
      </div>
      <div className="form-two">
        <label className="field">Cover image<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setImage(event.target.files?.[0] ?? null)} /></label>
        <label className="field">Status<select value={values.status} onChange={(event) => update("status", event.target.value === "PUBLISHED" ? "PUBLISHED" : "DRAFT")}><option value="DRAFT">Draft</option><option value="PUBLISHED">Published</option></select></label>
      </div>
      <p className="status-message" role="alert" data-error={Boolean(message)}>{message}</p>
      <div className="admin-form-actions"><button className="button" type="submit" disabled={pending}>{pending ? "Saving…" : values.id ? "Save changes" : "Create media item"}</button><button className="button button-outline" type="button" onClick={() => router.back()}>Cancel</button></div>
    </form>
  );
}
