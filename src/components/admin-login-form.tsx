"use client";

import { FormEvent, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

export function AdminLoginForm() {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    const formData = new FormData(event.currentTarget);
    try {
      const result = await signIn("credentials", {
        portal: "admin",
        email: formData.get("email"),
        password: formData.get("password"),
        redirect: false,
      });
      if (result?.error) {
        setMessage("The email or password was not recognized.");
        setPending(false);
        return;
      }
      router.push("/admin");
    } catch {
      setMessage("Sign-in is temporarily unavailable. Please try again.");
      setPending(false);
    }
  }

  return (
    <form className="form-grid" onSubmit={submit}>
      <label className="field">Email address<input name="email" type="email" autoComplete="username" required maxLength={254} /></label>
      <label className="field">Password<input name="password" type="password" autoComplete="current-password" required maxLength={200} /></label>
      <button className="button" type="submit" disabled={pending}>{pending ? "Signing in…" : "Sign in securely"}</button>
      <p className="status-message" role="alert" data-error="true">{message}</p>
    </form>
  );
}
