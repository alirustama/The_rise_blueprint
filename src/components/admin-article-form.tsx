"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import type { Pillar } from "@prisma/client";

type CategoryOption = { id: string; name: string; pillar: Pillar };
type ArticleValues = {
  id?: string;
  title: string;
  slug: string;
  description: string;
  content: string;
  imageUrl: string;
  categoryId: string;
  tagNames: string[];
  status: "DRAFT" | "PUBLISHED";
  featured: boolean;
};

const blank: ArticleValues = {
  title: "",
  slug: "",
  description: "",
  content: "",
  imageUrl: "",
  categoryId: "",
  tagNames: [],
  status: "DRAFT",
  featured: false,
};

export function AdminArticleForm({ categories, initial }: { categories: CategoryOption[]; initial?: ArticleValues }) {
  const router = useRouter();
  const [values, setValues] = useState<ArticleValues>(initial ?? blank);
  const [image, setImage] = useState<File | null>(null);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  function update<K extends keyof ArticleValues>(key: K, value: ArticleValues[K]) {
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

      const endpoint = values.id ? `/api/admin/articles/${values.id}` : "/api/admin/articles";
      const response = await fetch(endpoint, {
        method: values.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          imageUrl,
          tagNames: values.tagNames,
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "The article could not be saved.");
      router.push("/admin/articles");
      router.refresh();
    } catch (reason) {
      setMessage(reason instanceof Error ? reason.message : "The article could not be saved.");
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
      <label className="field">Article content<textarea className="content-editor" required minLength={80} maxLength={100000} value={values.content} onChange={(event) => update("content", event.target.value)} placeholder="Write the article content. Separate paragraphs with a blank line." /></label>
      <div className="form-two">
        <label className="field">Category<select required value={values.categoryId} onChange={(event) => update("categoryId", event.target.value)}><option value="">Choose a category</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name} — {category.pillar}</option>)}</select></label>
        <label className="field">Tags (comma separated)<input value={values.tagNames.join(", ")} onChange={(event) => update("tagNames", event.target.value.split(",").map((name) => name.trim()).filter(Boolean))} placeholder="learning, leadership, wellbeing" /></label>
      </div>
      <div className="form-two">
        <label className="field">Featured image<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setImage(event.target.files?.[0] ?? null)} /></label>
        <label className="field">Status<select value={values.status} onChange={(event) => update("status", event.target.value as ArticleValues["status"])}><option value="DRAFT">Draft</option><option value="PUBLISHED">Published</option></select></label>
      </div>
      <label className="check-label"><input type="checkbox" checked={values.featured} onChange={(event) => update("featured", event.target.checked)} /> Feature this article on the homepage</label>
      <p className="status-message" role="alert" data-error={Boolean(message)}>{message}</p>
      <div className="admin-form-actions"><button className="button" type="submit" disabled={pending}>{pending ? "Saving…" : values.id ? "Save changes" : "Create article"}</button><button className="button button-outline" type="button" onClick={() => router.back()}>Cancel</button></div>
    </form>
  );
}
