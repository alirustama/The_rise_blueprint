import Link from "next/link";

export default function NotFoundPage() {
  return <section className="error-page"><div className="container"><span className="eyebrow">404 — Page not found</span><h1>This page hasn’t<br /><em>risen yet.</em></h1><p>The page may have moved, or the link may be incorrect.</p><Link className="button" href="/">Return home</Link></div></section>;
}
