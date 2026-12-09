import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import { AdminNav } from "@/components/admin-nav";
import { AdminSignOut } from "@/components/admin-sign-out";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin dashboard" };

export default async function AdminDashboardPage() {
  const user = await requireAdmin();
  if (!user) redirect("/admin/login");
  const [articles, drafts, pendingStories, subscribers] = await prisma.$transaction([
    prisma.article.count(),
    prisma.article.count({ where: { status: "DRAFT" } }),
    prisma.storySubmission.count({ where: { status: "PENDING" } }),
    prisma.newsletterSubscriber.count({ where: { status: "SUBSCRIBED" } }),
  ]);
  return (
    <div className="admin-page">
      <div className="container">
        <div className="admin-header"><div><span className="eyebrow">Editorial workspace</span><h1>Good to see you, {user.name ?? "editor"}.</h1><p>Here’s the latest across your publication.</p></div><AdminSignOut /></div>
        <AdminNav />
        <div className="admin-stat-grid">
          <Stat label="All articles" value={articles} href="/admin/articles" />
          <Stat label="Drafts" value={drafts} href="/admin/articles" />
          <Stat label="Stories to review" value={pendingStories} href="/admin/stories" />
          <Stat label="Active subscribers" value={subscribers} href="/admin/newsletter" />
        </div>
        <div className="admin-quick-actions"><div><h2>Keep the journal growing</h2><p>Create a new article or review the community’s latest submissions.</p></div><div><Link className="button" href="/admin/articles/new">Write an article <span aria-hidden="true">↗</span></Link><Link className="button button-outline" href="/admin/stories">Review stories</Link></div></div>
      </div>
    </div>
  );
}

function Stat({ label, value, href }: { label: string; value: number; href: string }) {
  return <Link className="admin-stat-card" href={href}><span>{label}</span><strong>{value}</strong><span>Open →</span></Link>;
}
