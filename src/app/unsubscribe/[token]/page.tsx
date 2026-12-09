import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { UnsubscribeForm } from "@/components/unsubscribe-form";

export const metadata: Metadata = { title: "Newsletter preferences" };

type Props = { params: Promise<{ token: string }> };

export default async function UnsubscribePage({ params }: Props) {
  const { token } = await params;
  if (!/^[a-zA-Z0-9_-]{20,100}$/.test(token)) notFound();
  return <section className="unsubscribe-page"><div className="unsubscribe-card"><span className="eyebrow">Newsletter preferences</span><h1>Your inbox,<br /><em>your choice.</em></h1><p>Confirm below to stop receiving The Rise Blueprint newsletter.</p><UnsubscribeForm token={token} /></div></section>;
}
