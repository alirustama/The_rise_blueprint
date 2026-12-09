"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

export function SignupForm() {
  const [message, setMessage] = useState("");
  const [created, setCreated] = useState(false);
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    setPending(true);
    setMessage("");
    setCreated(false);

    try {
      const response = await fetch("/api/accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.get("name"),
          email: formData.get("email"),
          password: formData.get("password"),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Your account could not be created.");
      setCreated(true);
      setMessage(data.message);
      form.reset();
    } catch (reason) {
      setMessage(reason instanceof Error ? reason.message : "Your account could not be created.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="form-grid account-form" onSubmit={submit}>
      <label className="field">Full name<input name="name" autoComplete="name" required minLength={2} maxLength={100} /></label>
      <label className="field">Email address<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
      <label className="field">Password<input name="password" type="password" autoComplete="new-password" required minLength={12} maxLength={72} /></label>
      <span className="account-password-hint">Use 12 to 72 characters.</span>
      <button className="button" type="submit" disabled={pending}>{pending ? "Creating account…" : "Create account"} <span aria-hidden="true">→</span></button>
      <p className="status-message" role={created ? "status" : "alert"} data-error={!created && Boolean(message)}>{message}</p>
      {created && <Link className="account-success-link" href="/signin">Sign in to share your idea <span aria-hidden="true">→</span></Link>}
    </form>
  );
}
