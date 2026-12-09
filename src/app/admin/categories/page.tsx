import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminNav } from "@/components/admin-nav";
import { AdminCategories } from "@/components/admin-taxonomy-form";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Manage categories" };

export default async function AdminCategoriesPage() {
  const user = await requireAdmin();
  if (!user) redirect("/admin/login");
  const categories = await prisma.category.findMany({
    include: { _count: { select: { articles: true } } },
    orderBy: [{ pillar: "asc" }, { name: "asc" }],
  });
  return <div className="admin-page"><div className="container">
    <div className="admin-header"><div><span className="eyebrow">Content organization</span><h1>Categories</h1><p>Organize publishing across the platform’s pillars.</p></div></div>
    <AdminNav />
    <AdminCategories categories={categories} />
  </div></div>;
}
