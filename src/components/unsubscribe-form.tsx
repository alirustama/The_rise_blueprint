"use client";

import { useState } from "react";

export function UnsubscribeForm({ token }: { token: string }) {
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function unsubscribe() {
    setPending(true);
    setMessage("");
    try {
      const response = await fetch("/api/newsletter/unsubscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "The unsubscribe request could not be completed.");
      setMessage(result.message);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The unsubscribe request could not be completed.");
    } finally {
      setPending(false);
    }
  }

  return <div className="form-grid"><button className="button" onClick={unsubscribe} disabled={pending}>{pending ? "Updating…" : "Unsubscribe"}</button><p className="status-message" aria-live="polite">{message}</p></div>;
}
