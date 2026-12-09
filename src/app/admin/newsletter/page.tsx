import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminNav } from "@/components/admin-nav";
import { SubscriberStatusButton } from "@/components/admin-subscriber-actions";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Newsletter subscribers" };

export default async function AdminNewsletterPage() {
  const user = await requireAdmin();
  if (!user) redirect("/admin/login");
  const subscribers = await prisma.newsletterSubscriber.findMany({
    orderBy: { subscribedAt: "desc" },
    select: { id: true, email: true, status: true, subscribedAt: true, unsubscribedAt: true },
  });
  return <div className="admin-page"><div className="container">
    <div className="admin-header"><div><span className="eyebrow">Audience</span><h1>Newsletter</h1><p>View and update subscription status. No marketing email is sent by this application.</p></div></div>
    <AdminNav />
    {subscribers.length === 0 ? <div className="admin-empty">No subscribers yet.</div> : <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Email</th><th>Status</th><th>Subscribed</th><th>Unsubscribed</th><th>Actions</th></tr></thead><tbody>{subscribers.map((subscriber) => <tr key={subscriber.id}><td>{subscriber.email}</td><td><span className={`status-chip status-${subscriber.status.toLowerCase()}`}>{subscriber.status.toLowerCase()}</span></td><td>{subscriber.subscribedAt.toLocaleDateString("en-IN")}</td><td>{subscriber.unsubscribedAt?.toLocaleDateString("en-IN") ?? "—"}</td><td><SubscriberStatusButton id={subscriber.id} status={subscriber.status} /></td></tr>)}</tbody></table></div>}
  </div></div>;
}
