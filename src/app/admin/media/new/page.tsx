import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminMediaForm } from "@/components/admin-media-form";
import { AdminNav } from "@/components/admin-nav";
import { requireAdmin } from "@/lib/admin";

export const metadata: Metadata = { title: "Create media item" };

export default async function NewMediaPage() {
  const user = await requireAdmin();
  if (!user) redirect("/admin/login");
  return <div className="admin-page"><div className="container">
    <div className="admin-header"><div><span className="eyebrow">Media library</span><h1>Add media item</h1><p>Link to the hosted podcast episode or video.</p></div><Link className="button button-outline" href="/admin/media">Back to media</Link></div>
    <AdminNav />
    <div className="admin-panel"><AdminMediaForm /></div>
  </div></div>;
}
