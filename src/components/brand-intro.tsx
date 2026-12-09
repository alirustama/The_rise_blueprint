"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

type IntroPhase = "hidden" | "playing" | "leaving";

export function BrandIntro() {
  const [phase, setPhase] = useState<IntroPhase>("hidden");

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.sessionStorage.getItem("trb-intro-seen")) return;

    window.sessionStorage.setItem("trb-intro-seen", "true");

    const startTimer = window.setTimeout(() => setPhase("playing"), 0);
    const leaveTimer = window.setTimeout(() => setPhase("leaving"), 4550);
    const finishTimer = window.setTimeout(() => setPhase("hidden"), 5000);
    return () => {
      window.clearTimeout(startTimer);
      window.clearTimeout(leaveTimer);
      window.clearTimeout(finishTimer);
    };
  }, []);

  if (phase === "hidden") return null;

  return (
    <div className={`brand-intro${phase === "leaving" ? " is-leaving" : ""}`} role="status" aria-label="Welcome to The Rise Blueprint">
      <Image
        className="brand-intro-backdrop"
        src="/Triumphant%20Mountain%20Vista%20Adventure.png"
        alt=""
        fill
        priority
        sizes="100vw"
      />
      <div className="brand-intro-shade" />
      <div className="brand-intro-content">
        <Image
          className="brand-intro-logo"
          src="/the-rise-blueprint-logo.png"
          alt=""
          width={1152}
          height={768}
          priority
        />
        <strong className="brand-intro-name">The Rise Blueprint</strong>
        <span className="brand-intro-motto">For Individual, Community, and Nation</span>
      </div>
      <div className="brand-intro-progress" aria-hidden="true"><span /></div>
      <button className="brand-intro-skip" type="button" onClick={() => setPhase("hidden")}>Skip intro</button>
    </div>
  );
}
