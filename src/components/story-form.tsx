"use client";

import { FormEvent, useState } from "react";

const categories = [
  ["INDIVIDUAL", "Individual Rise"],
  ["COMMUNITY", "Community Rise"],
  ["NATION", "Nation Rise"],
];

export function StoryForm() {
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setPending(true);
    setMessage("");
    setError(false);

    try {
      const response = await fetch("/api/stories", { method: "POST", body: new FormData(form) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "We couldn’t submit your story.");
      setMessage(data.message);
      form.reset();
    } catch (reason) {
      setError(true);
      setMessage(reason instanceof Error ? reason.message : "We couldn’t submit your story.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="form-grid" onSubmit={submit}>
      <label className="field">Idea title<input name="title" required minLength={5} maxLength={160} /></label>
      <label className="field">Topic<select name="category" required defaultValue="INDIVIDUAL">{categories.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
      <label className="field">Your idea<textarea name="description" required minLength={80} maxLength={10000} placeholder="Share the idea, experience, or practical knowledge you want others to learn from (at least 80 characters)." /></label>
      <label className="field">Optional image<input name="image" type="file" accept="image/jpeg,image/png,image/webp" /></label>
      <label className="consent"><input name="consent" type="checkbox" value="true" required /> I give The Rise Blueprint permission to review this idea and publish it if approved.</label>
      <button className="button" type="submit" disabled={pending}>{pending ? "Sending…" : "Send idea for review"} <span aria-hidden="true">→</span></button>
      <p className="status-message" aria-live="polite" data-error={error}>{message}</p>
    </form>
  );
}
