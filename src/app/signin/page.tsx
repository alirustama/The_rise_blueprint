import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/auth";
import { AccountArtwork } from "@/components/account-artwork";
import { SigninForm } from "@/components/signin-form";
import { redirect } from "next/navigation";

export const metadata: Metadata = { title: "Member sign in" };

export default async function SigninPage() {
  const session = await auth();
  if (session?.user) {
    if (session.user.role === "MEMBER") redirect("/share-story");
    redirect(session.user.role === "ADMIN" ? "/admin" : "/admin/login");
  }

  return (
    <section className="account-page">
      <div className="container account-layout">
        <AccountArtwork
          eyebrow="Welcome back"
          title="Keep your ideas moving."
          description="Sign in to share a new idea or check in on the Rise Blueprint community."
        />
        <div className="account-card">
          <span className="eyebrow">Member sign in</span>
          <h1>Welcome back.</h1>
          <p>Sign in to share an idea for admin review.</p>
          <SigninForm />
          <p className="account-switch">New to The Rise Blueprint? <Link href="/signup">Create an account</Link></p>
          <p className="account-admin-link"><Link href="/admin/login">Administrator sign in</Link></p>
        </div>
      </div>
    </section>
  );
}
