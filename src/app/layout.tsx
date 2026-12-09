import type { Metadata } from "next";
import "./globals.css";
import { SiteHeader, SiteFooter } from "@/components/site-shell";
import { BrandIntro } from "@/components/brand-intro";

export const metadata: Metadata = {
  title: {
    default: "The Rise Blueprint — For Individual, Community, and Nation",
    template: "%s | The Rise Blueprint",
  },
  description:
    "To inspire meaningful progress through ideas, real-life experiences, knowledge, and practical learning.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  openGraph: {
    type: "website",
    siteName: "The Rise Blueprint",
    title: "The Rise Blueprint — For Individual, Community, and Nation",
    description: "To inspire meaningful progress through ideas, real-life experiences, knowledge, and practical learning.",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <BrandIntro />
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
