"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { DeleteResourceButton } from "@/components/admin-actions";
import type { Pillar } from "@prisma/client";

type Category = { id: string; name: string; slug: string; description: string | null; pillar: Pillar; _count: { articles: number } };
type Tag = { id: string; name: string; slug: string; _count: { articles: number } };

const pillarOptions: [Pillar, string][] = [
  ["INDIVIDUAL", "Individual Rise"],
  ["COMMUNITY", "Community Rise"],
  ["NATION", "Nation Rise"],
  ["RESEARCH", "Research & Insights"],
  ["LEARNING", "Learning Hub"],
  ["STORIES", "Rise Stories"],
];

export function AdminCategories({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    try {
      const response = await fetch(editing ? `/api/admin/categories/${editing.id}` : "/api/admin/categories", {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const result = await response.json();
      if (!response.ok) { setMessage(result.error ?? "Could not save category."); return; }
      if (!editing) form.reset();
      setEditing(null);
      router.refresh();
    } catch {
      setMessage("Could not save category. Check your connection and try again.");
    } finally {
      setPending(false);
    }
  }

  return <div className="taxonomy-grid">
    <form key={editing?.id ?? "new-category"} className="admin-panel form-grid" onSubmit={submit}>
      <h2>{editing ? "Edit category" : "Add category"}</h2>
      <label className="field">Name<input name="name" required minLength={2} maxLength={60} defaultValue={editing?.name} /></label>
      <label className="field">Slug<input name="slug" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" defaultValue={editing?.slug} /></label>
      <label className="field">Pillar<select name="pillar" defaultValue={editing?.pillar ?? "INDIVIDUAL"}>{pillarOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
      <label className="field">Description<input name="description" maxLength={300} defaultValue={editing?.description ?? ""} /></label>
      <div className="admin-form-actions"><button className="button" disabled={pending}>{pending ? "Saving…" : editing ? "Save category" : "Create category"}</button>{editing && <button className="button button-outline" type="button" onClick={() => setEditing(null)}>Cancel</button>}</div>
      <p className="status-message" role="alert" data-error={Boolean(message)}>{message}</p>
    </form>
    <div className="admin-panel">
      <h2>Categories</h2>
      {categories.length === 0 ? <p className="admin-empty">No categories yet.</p> : <div className="taxonomy-list">{categories.map((category) => <div className="taxonomy-row" key={category.id}><div><strong>{category.name}</strong><span>{category.slug} · {category.pillar} · {category._count.articles} articles</span></div><div className="action-group"><button className="table-action" type="button" onClick={() => { setEditing(category); setMessage(""); }}>Edit</button><DeleteResourceButton endpoint={`/api/admin/categories/${category.id}`} label={category.name} /></div></div>)}</div>}
    </div>
  </div>;
}

export function AdminTags({ tags }: { tags: Tag[] }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const [editing, setEditing] = useState<Tag | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    try {
      const response = await fetch(editing ? `/api/admin/tags/${editing.id}` : "/api/admin/tags", {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const result = await response.json();
      if (!response.ok) { setMessage(result.error ?? "Could not save tag."); return; }
      if (!editing) form.reset();
      setEditing(null);
      router.refresh();
    } catch {
      setMessage("Could not save tag. Check your connection and try again.");
    } finally {
      setPending(false);
    }
  }

  return <div className="taxonomy-grid">
    <form key={editing?.id ?? "new-tag"} className="admin-panel form-grid" onSubmit={submit}>
      <h2>{editing ? "Edit tag" : "Add tag"}</h2>
      <label className="field">Name<input name="name" required minLength={2} maxLength={40} defaultValue={editing?.name} /></label>
      <label className="field">Slug<input name="slug" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" defaultValue={editing?.slug} /></label>
      <div className="admin-form-actions"><button className="button" disabled={pending}>{pending ? "Saving…" : editing ? "Save tag" : "Create tag"}</button>{editing && <button className="button button-outline" type="button" onClick={() => setEditing(null)}>Cancel</button>}</div>
      <p className="status-message" role="alert" data-error={Boolean(message)}>{message}</p>
    </form>
    <div className="admin-panel">
      <h2>Tags</h2>
      {tags.length === 0 ? <p className="admin-empty">No tags yet.</p> : <div className="taxonomy-list">{tags.map((tag) => <div className="taxonomy-row" key={tag.id}><div><strong>{tag.name}</strong><span>{tag.slug} · {tag._count.articles} articles</span></div><div className="action-group"><button className="table-action" type="button" onClick={() => { setEditing(tag); setMessage(""); }}>Edit</button><DeleteResourceButton endpoint={`/api/admin/tags/${tag.id}`} label={tag.name} /></div></div>)}</div>}
    </div>
  </div>;
}
