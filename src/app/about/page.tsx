import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About us",
  description: "To inspire meaningful progress through ideas, real-life experiences, knowledge, and practical learning.",
};

export default function AboutPage() {
  return (
    <div className="showcase-page about-page">
      <header className="showcase-banner about-banner">
        <div className="container">
          <span className="eyebrow">Who we are</span>
          <h1>About Us</h1>
          <p><Link href="/">Home</Link><span aria-hidden="true">›</span> About</p>
        </div>
      </header>

      <section className="container showcase-mission">
        <div className="showcase-mission-art">
          <Image
            src="/Holographic%20Growth%20Chart%20Tablet.png"
            alt="A hand interacting with a glowing growth chart on a tablet"
            fill
            sizes="(max-width: 700px) 100vw, 46vw"
          />
        </div>
        <div className="showcase-mission-copy">
          <span className="eyebrow">Our mission</span>
          <h2>To inspire meaningful progress through ideas, real-life experiences, knowledge, and practical learning.</h2>
          <p>
            The Rise Blueprint is a place to learn, grow, and achieve. We share practical guides,
            thoughtful ideas, and real-world perspectives to help you take your next step with confidence.
          </p>
          <ul>
            <li>Learn from real-world experience</li>
            <li>Get practical and actionable insights</li>
            <li>Be part of a growing community</li>
          </ul>
          <Link className="button" href="/courses">Explore learning <span aria-hidden="true">→</span></Link>
        </div>
      </section>

      <section className="about-values">
        <div className="container">
          <div className="home-section-heading">
            <div><span className="eyebrow">What guides us</span><h2>Growth is better together.</h2></div>
          </div>
          <div className="values-grid">
            <article><span>01</span><h3>Keep learning</h3><p>We make useful knowledge easier to discover, understand, and put into practice.</p></article>
            <article><span>02</span><h3>Share generously</h3><p>Every perspective can help someone else find a new way forward.</p></article>
            <article><span>03</span><h3>Rise together</h3><p>Personal progress grows stronger when it opens doors for others, too.</p></article>
          </div>
        </div>
      </section>

      <section className="container showcase-cta">
        <div><span className="eyebrow">Your journey starts here</span><h2>Make room for what&apos;s possible.</h2></div>
        <Link className="button" href="/articles">Explore resources <span aria-hidden="true">→</span></Link>
      </section>
    </div>
  );
}
