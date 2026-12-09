"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function SubscriberStatusButton({ id, status }: { id: string; status: "SUBSCRIBED" | "UNSUBSCRIBED" }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  async function toggle() {
    const next = status === "SUBSCRIBED" ? "UNSUBSCRIBED" : "SUBSCRIBED";
    try {
      const response = await fetch(`/api/admin/newsletter/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      const result = await response.json();
      if (!response.ok) { setMessage(result.error ?? "Could not update subscriber."); return; }
      router.refresh();
    } catch {
      setMessage("Could not update subscriber. Check your connection and try again.");
    }
  }
  return <span><button className="table-action" onClick={toggle}>{status === "SUBSCRIBED" ? "Unsubscribe" : "Resubscribe"}</button>{message && <small role="alert">{message}</small>}</span>;
}
