import Image from "next/image";
import Link from "next/link";
import { ArticleGrid } from "@/components/article-card";
import { NewsletterForm } from "@/components/newsletter-form";
import { articleCardInclude } from "@/lib/articles";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const topics = [
  { title: "Tech & Coding", description: "Learn to code, build projects, and innovate.", icon: "</>", style: "topic-tech", href: "/articles?pillar=LEARNING" },
  { title: "AI & Machine Learning", description: "Explore AI tools and machine learning.", icon: "AI", style: "topic-ai", href: "/research" },
  { title: "Career Guidance", description: "Get interview tips and career advice.", icon: "↗", style: "topic-career", href: "/articles?pillar=INDIVIDUAL" },
  { title: "Productivity & Life", description: "Work smarter, live better, and find balance.", icon: "✦", style: "topic-life", href: "/articles?pillar=INDIVIDUAL" },
];

export default async function HomePage() {
  const articles = process.env.DATABASE_URL
    ? await prisma.article.findMany({
        where: { status: "PUBLISHED", publishedAt: { lte: new Date() } },
        include: articleCardInclude,
        orderBy: { publishedAt: "desc" },
        take: 3,
      })
    : [];

  return (
    <div className="home-page">
      <section className="home-hero">
        <Image
          className="home-hero-image"
          src="/Triumphant%20Mountain%20Vista%20Adventure.png"
          alt="A climber celebrating on a mountain summit above a wide valley"
          fill
          priority
          sizes="100vw"
        />
        <div className="home-hero-shade" />
        <div className="container home-hero-content">
          <div className="home-hero-copy">
            <p className="home-hero-kicker">For Individual, Community, and Nation</p>
            <h1>The Rise <span>Blueprint</span></h1>
            <p className="home-hero-description">
              Your ultimate guide to upskill, achieve your goals, and build a successful future.
            </p>
            <div className="home-hero-actions">
              <Link className="button button-light" href="/courses">Start Your Journey <span aria-hidden="true">→</span></Link>
              <Link className="button button-outline" href="/articles">Explore Resources</Link>
            </div>
          </div>
        </div>
        <div className="home-hero-bottom" aria-hidden="true">
          <span>01 — Make your next step count</span>
          <span>Scroll to explore ↓</span>
        </div>
      </section>

      <section className="container feature-rail" aria-label="What you can explore">
        <Link href="/articles?pillar=INDIVIDUAL"><span aria-hidden="true">↗</span>Career Growth<br />Strategies</Link>
        <Link href="/articles?pillar=LEARNING"><span aria-hidden="true">▤</span>In-Depth Learning<br />Resources</Link>
        <Link href="/research"><span aria-hidden="true">◎</span>AI &amp; Tech Insights</Link>
        <Link href="/articles"><span aria-hidden="true">✦</span>Practical Guides</Link>
      </section>

      <section className="container home-mission">
        <div className="home-mission-copy">
          <span className="eyebrow">Why choose us</span>
          <h2>Your Growth,<br /><em>Our Mission</em></h2>
          <p>
            To inspire meaningful progress through ideas, real-life experiences, knowledge, and practical learning.
          </p>
          <Link className="button" href="/about">Learn More <span aria-hidden="true">→</span></Link>
        </div>
        <div className="home-mission-art">
          <Image
            src="/Holographic%20Growth%20Chart%20Tablet.png"
            alt="A hand interacting with a glowing growth chart on a tablet"
            fill
            sizes="(max-width: 700px) 100vw, 48vw"
          />
        </div>
      </section>

      <section className="topics-section">
        <div className="container">
          <div className="home-section-heading">
            <div><span className="eyebrow">Popular topics</span><h2>Explore What You Love</h2></div>
            <Link className="section-link" href="/articles">View all resources <span aria-hidden="true">→</span></Link>
          </div>
          <div className="topic-grid">
            {topics.map((topic) => (
              <Link className="topic-card" href={topic.href} key={topic.title}>
                <span className={`topic-art ${topic.style}`} aria-hidden="true"><span>{topic.icon}</span></span>
                <span className="topic-card-copy">
                  <strong>{topic.title}</strong>
                  <span>{topic.description}</span>
                  <span className="topic-link">Explore <span aria-hidden="true">→</span></span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="home-learning" id="courses">
        <div className="container home-learning-inner">
          <div>
            <span className="eyebrow">Learning that moves you forward</span>
            <h2>Small steps.<br /><em>Big possibilities.</em></h2>
          </div>
          <p>Find practical learning resources for the skills you want to build and the goals you want to reach.</p>
          <Link className="button button-light" href="/courses">Explore Courses <span aria-hidden="true">→</span></Link>
        </div>
      </section>

      <section className="section home-articles">
        <div className="container">
          <div className="home-section-heading">
            <div><span className="eyebrow">Fresh perspectives</span><h2>Ideas for your next step</h2></div>
            <Link className="section-link" href="/articles">Visit the blog <span aria-hidden="true">→</span></Link>
          </div>
          {articles.length > 0
            ? <ArticleGrid articles={articles} />
            : <div className="home-articles-empty">New perspectives are on the way. Explore the learning hub and research library in the meantime.</div>}
        </div>
      </section>

      <section className="home-cta-band">
        <div className="container home-cta-inner">
          <div><span className="eyebrow">Your next chapter starts here</span><h2>Ready to Rise?</h2><p>Join our community and take the first step towards your dreams.</p></div>
          <Link className="button button-light" href="/share-story">Get Started <span aria-hidden="true">→</span></Link>
        </div>
      </section>

      <section className="home-newsletter" id="newsletter">
        <div className="container home-newsletter-inner">
          <div><span className="eyebrow">Stay curious</span><h2>Good ideas,<br /><em>delivered thoughtfully.</em></h2><p>Occasional perspectives and practical learning. Thoughtfully made, never noisy.</p></div>
          <div className="newsletter-card"><NewsletterForm /><span className="newsletter-privacy">By subscribing, you agree to receive emails from The Rise Blueprint. Unsubscribe any time.</span></div>
        </div>
      </section>
    </div>
  );
}
