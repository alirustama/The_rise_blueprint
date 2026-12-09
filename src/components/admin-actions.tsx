"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function ArticleDeleteButton({ id }: { id: string }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  async function remove() {
    if (!window.confirm("Delete this article permanently?")) return;
    try {
      const response = await fetch(`/api/admin/articles/${id}`, { method: "DELETE" });
      if (!response.ok) {
        const result = await response.json();
        setMessage(result.error ?? "The article could not be deleted.");
        return;
      }
      router.refresh();
    } catch {
      setMessage("The article could not be deleted. Check your connection and try again.");
    }
  }
  return <span><button className="table-action danger" onClick={remove}>Delete</button>{message && <small role="alert">{message}</small>}</span>;
}

export function StoryModerationActions({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  async function moderate(decision: "APPROVED" | "REJECTED") {
    try {
      const response = await fetch(`/api/admin/stories/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: decision }),
      });
      const result = await response.json();
      if (!response.ok) {
        setMessage(result.error ?? "The story could not be reviewed.");
        return;
      }
      router.refresh();
    } catch {
      setMessage("The story could not be reviewed. Check your connection and try again.");
    }
  }
  return <div className="action-group">
    {status !== "APPROVED" && <button className="table-action" onClick={() => moderate("APPROVED")}>Approve</button>}
    {status !== "REJECTED" && <button className="table-action danger" onClick={() => moderate("REJECTED")}>Reject</button>}
    {message && <small role="alert">{message}</small>}
  </div>;
}

export function DeleteResourceButton({ endpoint, label }: { endpoint: string; label: string }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  async function remove() {
    if (!window.confirm(`Delete ${label}?`)) return;
    try {
      const response = await fetch(endpoint, { method: "DELETE" });
      if (!response.ok) {
        const result = await response.json();
        setMessage(result.error ?? "The item could not be deleted.");
        return;
      }
      router.refresh();
    } catch {
      setMessage("The item could not be deleted. Check your connection and try again.");
    }
  }
  return <span><button className="table-action danger" onClick={remove}>Delete</button>{message && <small role="alert">{message}</small>}</span>;
}
