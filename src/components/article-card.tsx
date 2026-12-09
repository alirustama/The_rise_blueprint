import Image from "next/image";
import Link from "next/link";
import type { ArticleCardData } from "@/lib/articles";

const pillarNames: Record<string, string> = {
  INDIVIDUAL: "Individual Rise",
  COMMUNITY: "Community Rise",
  NATION: "Nation Rise",
  RESEARCH: "Research & Insights",
  LEARNING: "Learning Hub",
  STORIES: "Rise Stories",
};

export function ArticleCard({ article }: { article: ArticleCardData }) {
  return (
    <article className="article-card">
      <Link href={`/articles/${article.slug}`} aria-label={`Read ${article.title}`}>
        <div className="article-card-image">
          {article.imageUrl ? (
            <Image src={article.imageUrl} alt="" fill sizes="(max-width: 560px) 100vw, (max-width: 800px) 50vw, 33vw" unoptimized />
          ) : (
            <span className="image-mark" aria-hidden="true">rise.</span>
          )}
        </div>
        <div className="article-card-body">
          <div className="article-meta">
            <span className="pill">{pillarNames[article.category.pillar] ?? article.category.name}</span>
            <span>{article.readingTime} min read</span>
          </div>
          <h3>{article.title}</h3>
          <p>{article.description}</p>
          <div className="card-byline">
            <span>{article.author.name ?? "The Rise Blueprint"}</span>
            <span>{article.publishedAt?.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
          </div>
        </div>
      </Link>
    </article>
  );
}

export function ArticleGrid({ articles }: { articles: ArticleCardData[] }) {
  if (articles.length === 0) {
    return <div className="empty-state">No published articles here yet. Check back soon, or explore another pillar.</div>;
  }
  return <div className="article-grid">{articles.map((article) => <ArticleCard key={article.id} article={article} />)}</div>;
}
