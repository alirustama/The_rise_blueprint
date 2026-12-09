import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminArticleForm } from "@/components/admin-article-form";
import { AdminNav } from "@/components/admin-nav";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Create article" };

export default async function NewArticlePage() {
  const user = await requireAdmin();
  if (!user) redirect("/admin/login");
  const categories = await prisma.category.findMany({ select: { id: true, name: true, pillar: true }, orderBy: { name: "asc" } });
  return <div className="admin-page"><div className="container">
    <div className="admin-header"><div><span className="eyebrow">Content management</span><h1>Write an article</h1><p>Draft content or publish it directly to the journal.</p></div><Link className="button button-outline" href="/admin/articles">Back to articles</Link></div>
    <AdminNav />
    {categories.length === 0 && <p className="notice">Create at least one category before saving an article. <Link href="/admin/categories">Manage categories →</Link></p>}
    <div className="admin-panel"><AdminArticleForm categories={categories} /></div>
  </div></div>;
}
