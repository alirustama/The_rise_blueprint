import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/auth";
import { AccountArtwork } from "@/components/account-artwork";
import { SignupForm } from "@/components/signup-form";
import { redirect } from "next/navigation";

export const metadata: Metadata = { title: "Create an account" };

export default async function SignupPage() {
  const session = await auth();
  if (session?.user) {
    if (session.user.role === "MEMBER") redirect("/share-story");
    redirect(session.user.role === "ADMIN" ? "/admin" : "/admin/login");
  }

  return (
    <section className="account-page">
      <div className="container account-layout">
        <AccountArtwork
          eyebrow="Your voice matters"
          title="Every good idea can move us forward."
          description="Create an account to share your idea with The Rise Blueprint community."
        />
        <div className="account-card">
          <span className="eyebrow">Join the community</span>
          <h1>Create your account</h1>
          <p>Sign up to share an idea, experience, or practical lesson. Every submission goes to an admin for review.</p>
          <SignupForm />
          <p className="account-switch">Already have an account? <Link href="/signin">Sign in</Link></p>
        </div>
      </div>
    </section>
  );
}
