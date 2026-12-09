import type { Metadata } from "next";
import Link from "next/link";
import { ArticleGrid } from "@/components/article-card";
import { searchArticles } from "@/lib/articles";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Research & Insights" };

export default async function ResearchPage() {
  const articles = process.env.DATABASE_URL ? await searchArticles({ pillar: "RESEARCH", pageSize: 12 }) : { articles: [] };
  return (
    <>
      <header className="listing-hero research-hero"><div className="container"><span className="eyebrow">Research &amp; insights</span><h1>Knowledge for<br /><em>what comes next.</em></h1><p>Research articles, reports, educational resources, and perspectives to help make sense of the challenges and possibilities ahead.</p></div></header>
      <section className="container listing-content">
        {!process.env.DATABASE_URL && <p className="notice" role="status">Connect PostgreSQL to publish research and insights.</p>}
        <div className="research-note"><span aria-hidden="true">◎</span><p>We value credible sources and transparent context. No research or references are invented for this platform.</p></div>
        <ArticleGrid articles={articles.articles} />
        <div className="contribute-note"><p>Have a research insight or educational resource to share?</p><Link className="button button-outline" href="/share-story">Contribute a perspective</Link></div>
      </section>
    </>
  );
}
