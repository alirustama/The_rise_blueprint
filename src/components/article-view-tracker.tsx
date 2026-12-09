"use client";

import { useEffect } from "react";

export function ArticleViewTracker({ articleId }: { articleId: string }) {
  useEffect(() => {
    const key = `trb-viewed-${articleId}`;
    try {
      if (window.sessionStorage.getItem(key)) return;
      window.sessionStorage.setItem(key, "1");
    } catch {
      // Private browsing may disable storage; record the view for this page visit.
    }

    void fetch(`/api/articles/${articleId}/view`, { method: "POST" }).catch((error: unknown) => {
      console.error("Could not record article view", error);
    });
  }, [articleId]);

  return null;
}
