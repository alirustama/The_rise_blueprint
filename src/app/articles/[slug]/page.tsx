import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleGrid } from "@/components/article-card";
import { ArticleViewTracker } from "@/components/article-view-tracker";
import { articleCardInclude } from "@/lib/articles";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  if (!process.env.DATABASE_URL) return { title: "Article" };
  const article = await prisma.article.findFirst({
    where: { slug, status: "PUBLISHED", publishedAt: { lte: new Date() } },
    select: { title: true, description: true, imageUrl: true },
  });
  if (!article) return { title: "Article not found" };
  return {
    title: article.title,
    description: article.description,
    openGraph: { title: article.title, description: article.description, images: article.imageUrl ? [article.imageUrl] : [] },
  };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  if (!process.env.DATABASE_URL) {
    return <div className="container article-unavailable"><h1>Articles are not connected yet</h1><p>Configure the database to publish content.</p><Link className="button" href="/articles">Back to the journal</Link></div>;
  }
  const article = await prisma.article.findFirst({
    where: { slug, status: "PUBLISHED", publishedAt: { lte: new Date() } },
    include: {
      ...articleCardInclude,
      tags: { include: { tag: true } },
    },
  });
  if (!article) notFound();

  const related = await prisma.article.findMany({
    where: {
      id: { not: article.id },
      status: "PUBLISHED",
      publishedAt: { lte: new Date() },
      categoryId: article.categoryId,
    },
    include: articleCardInclude,
    take: 3,
    orderBy: { publishedAt: "desc" },
  });

  return (
    <>
      <article className="article-page">
        <ArticleViewTracker articleId={article.id} />
        <div className="article-topline"><Link href="/articles">Journal</Link><span aria-hidden="true">/</span><Link href={`/articles?category=${article.category.slug}`}>{article.category.name}</Link></div>
        <header className="article-header">
          <span className="pill">{article.category.name}</span>
          <h1>{article.title}</h1>
          <p className="article-deck">{article.description}</p>
          <div className="article-byline"><span>By {article.author.name ?? "The Rise Blueprint"}</span><span>{article.publishedAt?.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</span><span>{article.readingTime} min read</span></div>
        </header>
        {article.imageUrl && <div className="article-hero-image"><Image src={article.imageUrl} alt="" fill priority sizes="100vw" unoptimized /></div>}
        <div className="article-body">
          {article.content.split(/\n{2,}/).filter(Boolean).map((paragraph, index) => (
            <p key={index}>{paragraph.trim().replace(/^#{1,6}\s+/, "")}</p>
          ))}
          {article.tags.length > 0 && <div className="article-tags"><strong>Topics</strong>{article.tags.map(({ tag }) => <span key={tag.id}>{tag.name}</span>)}</div>}
        </div>
        <div className="article-share-note"><span className="eyebrow">Ideas grow when shared</span><p>Have an experience or perspective to add?</p><Link className="button" href="/share-story">Share your story <span aria-hidden="true">↗</span></Link></div>
      </article>
      {related.length > 0 && <section className="section related-section"><div className="container"><div className="section-heading"><div><span className="eyebrow">Keep exploring</span><h2>More in <em>{article.category.name}.</em></h2></div><Link className="section-link" href={`/articles?category=${article.category.slug}`}>View all <span aria-hidden="true">↗</span></Link></div><ArticleGrid articles={related} /></div></section>}
    </>
  );
}
