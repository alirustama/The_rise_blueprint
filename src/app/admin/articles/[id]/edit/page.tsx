import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AdminArticleForm } from "@/components/admin-article-form";
import { AdminNav } from "@/components/admin-nav";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Edit article" };

type Props = { params: Promise<{ id: string }> };

export default async function EditArticlePage({ params }: Props) {
  const user = await requireAdmin();
  if (!user) redirect("/admin/login");
  const { id } = await params;
  const [article, categories] = await Promise.all([
    prisma.article.findUnique({ where: { id }, include: { tags: { include: { tag: { select: { name: true } } } } } }),
    prisma.category.findMany({ select: { id: true, name: true, pillar: true }, orderBy: { name: "asc" } }),
  ]);
  if (!article) notFound();
  return <div className="admin-page"><div className="container">
    <div className="admin-header"><div><span className="eyebrow">Content management</span><h1>Edit article</h1><p>Changes are saved to the article record.</p></div><Link className="button button-outline" href="/admin/articles">Back to articles</Link></div>
    <AdminNav />
    <div className="admin-panel"><AdminArticleForm categories={categories} initial={{
      id: article.id,
      title: article.title,
      slug: article.slug,
      description: article.description,
      content: article.content,
      imageUrl: article.imageUrl ?? "",
      categoryId: article.categoryId,
      tagNames: article.tags.map(({ tag }) => tag.name),
      status: article.status,
      featured: article.featured,
    }} /></div>
  </div></div>;
}
