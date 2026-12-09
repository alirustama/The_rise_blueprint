import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminNav } from "@/components/admin-nav";
import { AdminTags } from "@/components/admin-taxonomy-form";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Manage tags" };

export default async function AdminTagsPage() {
  const user = await requireAdmin();
  if (!user) redirect("/admin/login");
  const tags = await prisma.tag.findMany({
    include: { _count: { select: { articles: true } } },
    orderBy: { name: "asc" },
  });
  return <div className="admin-page"><div className="container">
    <div className="admin-header"><div><span className="eyebrow">Content organization</span><h1>Tags</h1><p>Keep related ideas discoverable with consistent tags.</p></div></div>
    <AdminNav />
    <AdminTags tags={tags} />
  </div></div>;
}
