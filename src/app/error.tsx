"use client";

import { useEffect } from "react";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("Page rendering failed", error);
  }, [error]);

  return <section className="error-page"><div className="container"><span className="eyebrow">A temporary pause</span><h1>We couldn’t load this page.</h1><p>Please try again. If the problem continues, the site administrator may need to check the application logs or database connection.</p><button className="button" onClick={() => reset()}>Try again</button></div></section>;
}
