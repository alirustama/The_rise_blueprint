import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Courses & learning",
  description: "Explore practical learning pathways for technology, career growth, and everyday productivity.",
};

const courses = [
  { title: "Python for Everyone", description: "Start with the foundations and build your confidence with code.", icon: "Py", style: "course-python", query: "Python" },
  { title: "React Development", description: "Understand the building blocks of modern interactive websites.", icon: "⚛", style: "course-react", query: "React" },
  { title: "AI & Machine Learning", description: "Explore the ideas and tools changing how we work and learn.", icon: "AI", style: "course-ai", query: "AI" },
  { title: "Automation Essentials", description: "Discover practical ways to simplify repetitive digital tasks.", icon: "✓", style: "course-automation", query: "automation" },
  { title: "Web Development", description: "Learn how the web works and how to create useful experiences.", icon: "◎", style: "course-web", query: "web development" },
  { title: "Data & Insights", description: "Build a foundation for reading data and making informed decisions.", icon: "▥", style: "course-data", query: "data" },
];

export default function CoursesPage() {
  return (
    <div className="showcase-page courses-page">
      <header className="showcase-banner courses-banner">
        <div className="container">
          <span className="eyebrow">Learn. Practice. Grow.</span>
          <h1>Our Courses</h1>
          <p>Explore practical learning pathways to build skills for what comes next.</p>
        </div>
      </header>

      <section className="container courses-content">
        <div className="home-section-heading">
          <div><span className="eyebrow">Learning pathways</span><h2>Find your next skill.</h2></div>
          <p>Start with a topic that interests you. Our learning library brings together accessible guides and resources to help you keep moving.</p>
        </div>
        <div className="courses-grid">
          {courses.map((course) => (
            <article className="course-card" key={course.title}>
              <span className={`course-icon ${course.style}`} aria-hidden="true">{course.icon}</span>
              <h3>{course.title}</h3>
              <p>{course.description}</p>
              <Link href={`/articles?q=${encodeURIComponent(course.query)}&pillar=LEARNING`}>Explore resources <span aria-hidden="true">→</span></Link>
            </article>
          ))}
        </div>
        <div className="courses-footer-link">
          <Link className="button button-outline" href="/articles?pillar=LEARNING">Explore all resources <span aria-hidden="true">→</span></Link>
        </div>
      </section>
    </div>
  );
}
