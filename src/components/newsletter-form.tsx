"use client";

import { FormEvent, useState } from "react";

export function NewsletterForm() {
  const [message, setMessage] = useState("");
  const [unsubscribeUrl, setUnsubscribeUrl] = useState("");
  const [error, setError] = useState(false);
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    setUnsubscribeUrl("");
    setError(false);
    const form = event.currentTarget;
    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: new FormData(form).get("email"),
          consent: new FormData(form).get("consent") === "on",
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Subscription failed. Please try again.");
      setMessage(data.message);
      setUnsubscribeUrl(data.unsubscribeUrl);
      form.reset();
    } catch (reason) {
      setError(true);
      setMessage(reason instanceof Error ? reason.message : "Subscription failed. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="newsletter-form" onSubmit={submit}>
      <label className="sr-only" htmlFor="newsletter-email">Email address</label>
      <input id="newsletter-email" name="email" type="email" autoComplete="email" placeholder="Your email address" required maxLength={254} />
      <button className="button" type="submit" disabled={pending}>{pending ? "Joining…" : "Join the newsletter"} <span aria-hidden="true">→</span></button>
      <label className="newsletter-consent"><input name="consent" type="checkbox" required /> I agree to receive occasional emails from The Rise Blueprint.</label>
      <p className="newsletter-message" aria-live="polite" data-error={error}>{message}</p>
      {unsubscribeUrl && <a className="unsubscribe-link" href={unsubscribeUrl}>Unsubscribe from this newsletter</a>}
    </form>
  );
}
