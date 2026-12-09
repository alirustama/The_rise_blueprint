import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminNav } from "@/components/admin-nav";
import { ArticleDeleteButton } from "@/components/admin-actions";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Manage articles" };

export default async function AdminArticlesPage() {
  const user = await requireAdmin();
  if (!user) redirect("/admin/login");
  const articles = await prisma.article.findMany({
    include: { category: { select: { name: true } }, author: { select: { name: true } } },
    orderBy: { updatedAt: "desc" },
  });
  return (
    <div className="admin-page"><div className="container">
      <div className="admin-header"><div><span className="eyebrow">Content management</span><h1>Articles</h1><p>Create, edit, publish, and organize the journal.</p></div><Link className="button" href="/admin/articles/new">New article <span aria-hidden="true">＋</span></Link></div>
      <AdminNav />
      {articles.length === 0 ? <div className="admin-empty">No articles created. Start with a new article.</div> : <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Title</th><th>Category</th><th>Status</th><th>Updated</th><th>Actions</th></tr></thead><tbody>{articles.map((article) => <tr key={article.id}><td><strong>{article.title}</strong><small>/{article.slug}</small></td><td>{article.category.name}</td><td><span className={`status-chip status-${article.status.toLowerCase()}`}>{article.status.toLowerCase()}</span></td><td>{article.updatedAt.toLocaleDateString("en-IN")}</td><td><div className="action-group"><Link className="table-action" href={`/admin/articles/${article.id}/edit`}>Edit</Link>{article.status === "PUBLISHED" && <Link className="table-action" href={`/articles/${article.slug}`} target="_blank">View</Link>}<ArticleDeleteButton id={article.id} /></div></td></tr>)}</tbody></table></div>}
    </div></div>
  );
}
