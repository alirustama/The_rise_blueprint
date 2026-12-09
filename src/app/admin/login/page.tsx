import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AdminLoginForm } from "@/components/admin-login-form";

export const metadata: Metadata = { title: "Admin sign in" };

export default async function AdminLoginPage() {
  const session = await auth();
  if (session?.user?.role === "ADMIN") redirect("/admin");
  if (session?.user?.role === "MEMBER") redirect("/share-story");
  return (
    <section className="admin-login-page">
      <div className="admin-login-card">
        <Image className="admin-login-logo" src="/the-rise-blueprint-logo.png" alt="The Rise Blueprint" width={1152} height={768} priority />
        <span className="eyebrow">Editorial workspace</span>
        <h1>Welcome <em>back.</em></h1>
        <p>Sign in with your administrator credentials to manage The Rise Blueprint.</p>
        <AdminLoginForm />
      </div>
    </section>
  );
}
