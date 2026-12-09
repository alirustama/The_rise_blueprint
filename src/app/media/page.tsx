import type { Metadata } from "next";
import { MediaCard } from "@/components/media-card";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Podcasts & Videos" };

export default async function MediaPage() {
  const databaseConfigured = Boolean(process.env.DATABASE_URL);
  const items = databaseConfigured
    ? await prisma.mediaItem.findMany({
        where: { status: "PUBLISHED", publishedAt: { lte: new Date() } },
        orderBy: { publishedAt: "desc" },
        take: 30,
      })
    : [];
  return (
    <>
      <header className="listing-hero media-hero"><div className="container"><span className="eyebrow">Podcasts &amp; videos</span><h1>Listen. Watch.<br /><em>See what’s possible.</em></h1><p>Audio and video perspectives on learning, community, and ideas shaping a more thoughtful tomorrow.</p></div></header>
      <section className="container listing-content">
        {!databaseConfigured && <p className="notice" role="status">Connect PostgreSQL to publish podcasts and videos.</p>}
        {items.length === 0 ? <div className="empty-state">No podcasts or videos have been published yet.</div> : <div className="media-grid media-page-grid">{items.map((item) => <MediaCard item={item} key={item.id} />)}</div>}
      </section>
    </>
  );
}
