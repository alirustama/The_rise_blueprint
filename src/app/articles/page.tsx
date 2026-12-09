import type { Metadata } from "next";
import { Pillar } from "@prisma/client";
import Link from "next/link";
import { ArticleGrid } from "@/components/article-card";
import { searchArticles } from "@/lib/articles";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Explore articles" };

type SearchParams = Promise<{ q?: string; category?: string; pillar?: string; page?: string }>;

const pillars: [Pillar, string][] = [
  ["INDIVIDUAL", "Individual Rise"],
  ["COMMUNITY", "Community Rise"],
  ["NATION", "Nation Rise"],
  ["RESEARCH", "Research & Insights"],
  ["LEARNING", "Learning Hub"],
  ["STORIES", "Rise Stories"],
];

export default async function ArticlesPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const query = params.q?.trim().slice(0, 100);
  const category = params.category?.trim().slice(0, 80);
  const page = Math.max(1, Math.min(1000, Number(params.page) || 1));
  const pillar = Object.values(Pillar).find((value) => value === params.pillar);
  const databaseConfigured = Boolean(process.env.DATABASE_URL);
  const result = databaseConfigured
    ? await searchArticles({
        query,
        categorySlug: category,
        pillar,
        page,
      })
    : { articles: [], pageCount: 0 };

  return (
    <div className="listing-page">
      <header className="listing-hero">
        <div className="container">
          <span className="eyebrow">The journal</span>
          <h1>Ideas for a world<br /><em>on the rise.</em></h1>
          <p>Perspective, research, and practical knowledge across individual growth, community strength, and national progress.</p>
        </div>
      </header>
      <section className="container listing-content">
        {!databaseConfigured && <p className="notice" role="status">Connect PostgreSQL to load published articles.</p>}
        <form className="search-bar" action="/articles">
          <label className="sr-only" htmlFor="article-search">Search articles</label>
          <input id="article-search" type="search" name="q" defaultValue={query} placeholder="Search ideas, topics, and stories" />
          <button className="button" type="submit">Search <span aria-hidden="true">⌕</span></button>
        </form>
        <nav className="filter-row" aria-label="Filter by pillar">
          <Link className={!pillar ? "filter-active" : ""} href="/articles">All articles</Link>
          {pillars.map(([value, label]) => (
            <Link key={value} className={pillar === value ? "filter-active" : ""} href={`/articles?pillar=${value}`}>{label}</Link>
          ))}
        </nav>
        <div className="listing-result-line">
          <span>{query ? `Search results for “${query}”` : pillar ? pillars.find(([value]) => value === pillar)?.[1] : "Latest perspectives"}</span>
          {result.pageCount > 0 && <span>Page {page} of {result.pageCount}</span>}
        </div>
        <ArticleGrid articles={result.articles} />
        {result.pageCount > 1 && (
          <nav className="pagination" aria-label="Article pages">
            {page > 1 && <Link className="button button-outline" href={pageHref(page - 1, query, pillar, category)}>← Previous</Link>}
            {page < result.pageCount && <Link className="button button-outline" href={pageHref(page + 1, query, pillar, category)}>Next page →</Link>}
          </nav>
        )}
      </section>
    </div>
  );
}

function pageHref(page: number, query?: string, pillar?: Pillar, category?: string) {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (pillar) params.set("pillar", pillar);
  if (category) params.set("category", category);
  params.set("page", String(page));
  return `/articles?${params.toString()}`;
}
