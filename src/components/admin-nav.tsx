import Link from "next/link";

const links = [
  ["/admin", "Overview"],
  ["/admin/articles", "Articles"],
  ["/admin/media", "Media"],
  ["/admin/categories", "Categories"],
  ["/admin/tags", "Tags"],
  ["/admin/stories", "Story submissions"],
  ["/admin/newsletter", "Newsletter"],
];

export function AdminNav() {
  return <nav className="admin-nav" aria-label="Admin navigation">{links.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}</nav>;
}
