import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Rise Stories" };

export default async function StoriesPage() {
  const databaseConfigured = Boolean(process.env.DATABASE_URL);
  const stories = databaseConfigured
    ? await prisma.storySubmission.findMany({
        where: { status: "APPROVED" },
        select: { id: true, title: true, description: true, category: true, imageUrl: true, reviewedAt: true },
        orderBy: { reviewedAt: "desc" },
        take: 30,
      })
    : [];
  return (
    <>
      <header className="listing-hero stories-hero"><div className="container"><span className="eyebrow">Rise stories</span><h1>Every journey<br />holds a <em>lesson.</em></h1><p>Real-life experiences of personal achievement, educational journeys, community initiatives, and innovation.</p></div></header>
      <section className="container listing-content">
        {!databaseConfigured && <p className="notice" role="status">Connect PostgreSQL to explore approved stories.</p>}
        {stories.length === 0 ? <div className="empty-state">There are no approved stories to share just yet. Have a journey that could inspire someone? <Link href="/share-story">Share it with us.</Link></div> : (
          <div className="story-grid">{stories.map((story) => (
            <article className="story-card" key={story.id}>
              {story.imageUrl && <div className="story-card-image"><Image src={story.imageUrl} alt="" fill sizes="(max-width: 700px) 100vw, 50vw" unoptimized /></div>}
              <span className="pill">{story.category.toLowerCase()} rise</span>
              <h2>{story.title}</h2><p>{story.description}</p>
              {story.reviewedAt && <span className="article-meta">{story.reviewedAt.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</span>}
            </article>
          ))}</div>
        )}
        <div className="contribute-note"><p>Your story may be the encouragement someone else needs.</p><Link className="button" href="/share-story">Share your story <span aria-hidden="true">↗</span></Link></div>
      </section>
    </>
  );
}
