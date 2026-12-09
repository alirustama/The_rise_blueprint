import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminNav } from "@/components/admin-nav";
import { DeleteResourceButton } from "@/components/admin-actions";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Manage podcasts and videos" };

export default async function AdminMediaPage() {
  const user = await requireAdmin();
  if (!user) redirect("/admin/login");
  const items = await prisma.mediaItem.findMany({ orderBy: { updatedAt: "desc" } });
  return (
    <div className="admin-page"><div className="container">
      <div className="admin-header"><div><span className="eyebrow">Media library</span><h1>Podcasts &amp; videos</h1><p>Add external listening and viewing links, then publish them to the media library.</p></div><Link className="button" href="/admin/media/new">New media item <span aria-hidden="true">＋</span></Link></div>
      <AdminNav />
      {items.length === 0 ? <div className="admin-empty">No media items yet.</div> : <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Title</th><th>Format</th><th>Status</th><th>Updated</th><th>Actions</th></tr></thead><tbody>{items.map((item) => <tr key={item.id}><td><strong>{item.title}</strong><small>/{item.slug}</small></td><td>{item.mediaType.toLowerCase()}</td><td><span className={`status-chip status-${item.status.toLowerCase()}`}>{item.status.toLowerCase()}</span></td><td>{item.updatedAt.toLocaleDateString("en-IN")}</td><td><div className="action-group"><Link className="table-action" href={`/admin/media/${item.id}/edit`}>Edit</Link>{item.status === "PUBLISHED" && <a className="table-action" href={item.mediaUrl} target="_blank" rel="noreferrer">Open</a>}<DeleteResourceButton endpoint={`/api/admin/media/${item.id}`} label={item.title} /></div></td></tr>)}</tbody></table></div>}
    </div></div>
  );
}
