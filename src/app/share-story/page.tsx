import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { StoryForm } from "@/components/story-form";

export const metadata: Metadata = { title: "Share an idea" };

export default async function ShareStoryPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/signin");
  if (session.user.role !== "MEMBER") {
    redirect(session.user.role === "ADMIN" ? "/admin" : "/admin/login");
  }

  return (
    <section className="form-page">
      <div className="container form-page-grid">
        <header className="form-page-intro"><span className="eyebrow">Your voice matters</span><h1>Share an idea.<br /><em>Inspire progress.</em></h1><p>Share an experience, lesson, or practical idea that could help others see what is possible.</p><div className="review-note"><strong>What happens next?</strong><p>An admin reviews every submission. Your idea remains private until it is approved for publication.</p></div></header>
        <div className="form-panel"><StoryForm /></div>
      </div>
    </section>
  );
}
