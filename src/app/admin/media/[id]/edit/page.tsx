import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AdminMediaForm } from "@/components/admin-media-form";
import { AdminNav } from "@/components/admin-nav";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Edit media item" };

type Props = { params: Promise<{ id: string }> };

export default async function EditMediaPage({ params }: Props) {
  const user = await requireAdmin();
  if (!user) redirect("/admin/login");
  const { id } = await params;
  const item = await prisma.mediaItem.findUnique({ where: { id } });
  if (!item) notFound();
  return <div className="admin-page"><div className="container">
    <div className="admin-header"><div><span className="eyebrow">Media library</span><h1>Edit media item</h1><p>Update the listing, destination link, or publication status.</p></div><Link className="button button-outline" href="/admin/media">Back to media</Link></div>
    <AdminNav />
    <div className="admin-panel"><AdminMediaForm initial={{
      id: item.id,
      title: item.title,
      slug: item.slug,
      description: item.description,
      mediaType: item.mediaType,
      mediaUrl: item.mediaUrl,
      imageUrl: item.imageUrl ?? "",
      status: item.status,
    }} /></div>
  </div></div>;
}
