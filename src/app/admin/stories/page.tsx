import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminNav } from "@/components/admin-nav";
import { StoryModerationActions } from "@/components/admin-actions";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Review story submissions" };

export default async function AdminStoriesPage() {
  const user = await requireAdmin();
  if (!user) redirect("/admin/login");
  const stories = await prisma.storySubmission.findMany({ orderBy: { createdAt: "desc" } });
  return <div className="admin-page"><div className="container">
    <div className="admin-header"><div><span className="eyebrow">Community submissions</span><h1>Ideas &amp; stories</h1><p>Review every submission before it appears publicly.</p></div></div>
    <AdminNav />
    {stories.length === 0 ? <div className="admin-empty">No story submissions yet.</div> : <div className="admin-submission-list">{stories.map((story) => <article className="admin-submission" key={story.id}>
      <div className="admin-submission-top"><div><span className="pill">{story.category.toLowerCase()} rise</span><span className={`status-chip status-${story.status.toLowerCase()}`}>{story.status.toLowerCase()}</span></div><span className="article-meta">{story.createdAt.toLocaleString("en-IN")}</span></div>
      <h2>{story.title}</h2><p>{story.description}</p><div className="submission-meta"><span>{story.fullName} · <a href={`mailto:${story.email}`}>{story.email}</a></span><span>Consent: {story.consent ? "yes" : "no"}</span>{story.imageUrl && <a href={story.imageUrl} target="_blank" rel="noreferrer">View image</a>}</div>
      <StoryModerationActions id={story.id} status={story.status} />
    </article>)}</div>}
  </div></div>;
}
