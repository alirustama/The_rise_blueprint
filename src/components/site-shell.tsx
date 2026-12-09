import Image from "next/image";
import Link from "next/link";

const navigation = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/courses", label: "Courses" },
  { href: "/research", label: "Resources" },
  { href: "/articles", label: "Blog" },
  { href: "/#newsletter", label: "Contact" },
];

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link className="brand" href="/" aria-label="The Rise Blueprint home">
          <Image className="brand-logo" src="/the-rise-blueprint-logo.png" alt="" width={1152} height={768} priority />
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {navigation.map((item) => <Link key={item.href} href={item.href}>{item.label}</Link>)}
        </nav>
        <div className="header-actions">
          <Link className="header-signin" href="/signin">Sign in</Link>
          <Link className="button header-cta" href="/signup">Create account <span aria-hidden="true">→</span></Link>
        </div>
        <details className="mobile-menu">
          <summary aria-label="Open navigation menu"><span /><span /><span /></summary>
          <nav aria-label="Mobile navigation">
            {navigation.map((item) => <Link key={item.href} href={item.href}>{item.label}</Link>)}
            <Link href="/signup">Create account</Link>
            <Link href="/signin">Sign in</Link>
            <Link href="/share-story">Share an idea</Link>
            <Link href="/admin">Admin</Link>
          </nav>
        </details>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-main">
        <div className="footer-brand">
          <Link className="brand brand-light" href="/">
            <span className="footer-logo-wrap">
              <Image className="footer-logo" src="/the-rise-blueprint-logo.png" alt="The Rise Blueprint" width={1152} height={768} />
            </span>
          </Link>
          <p>To inspire meaningful progress through ideas, real-life experiences, knowledge, and practical learning.</p>
        </div>
        <div className="footer-links">
          <strong>Explore</strong>
          <Link href="/about">About us</Link>
          <Link href="/courses">Courses</Link>
          <Link href="/articles">Blog</Link>
          <Link href="/research">Resources</Link>
        </div>
        <div className="footer-links">
          <strong>Take part</strong>
          <Link href="/share-story">Share an idea</Link>
          <Link href="/signup">Create account</Link>
          <Link href="/signin">Sign in</Link>
          <Link href="/#newsletter">Join the newsletter</Link>
          <Link href="/stories">Rise stories</Link>
          <Link href="/media">Podcasts &amp; videos</Link>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} The Rise Blueprint</span>
        <span>For Individual, Community, and Nation</span>
      </div>
    </footer>
  );
}
