"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ORYNEZ_LOGO_3D } from "@/site/logo3d-data";

// Original Orynez opening curtain. Once per session, skipped on reload
// within the session, skipped for reduced motion, and never blocks the
// page if JavaScript fails because the hero is only hidden after this
// component adds the curtain class.
export default function PageLoader() {
  const [phase, setPhase] = useState<"idle" | "hold" | "exit" | "done">("idle");

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem("orynez-opening-seen") === "1";
    } catch {
      seen = false;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (seen || reduced) {
      setPhase("done");
      return;
    }
    try {
      sessionStorage.setItem("orynez-opening-seen", "1");
    } catch {
      // Storage blocked: still play once for this page view.
    }
    const root = document.documentElement;
    root.classList.add("orynez-curtain-active");
    setPhase("hold");
    const exitTimer = setTimeout(() => {
      root.classList.add("orynez-curtain-reveal");
      setPhase("exit");
    }, 1450);
    const doneTimer = setTimeout(() => {
      root.classList.remove("orynez-curtain-active", "orynez-curtain-reveal");
      setPhase("done");
    }, 2550);
    return () => {
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
      root.classList.remove("orynez-curtain-active", "orynez-curtain-reveal");
    };
  }, []);

  if (phase === "idle" || phase === "done") return null;

  // Portal to body so no transformed ancestor can trap the fixed curtain.
  return createPortal(
    <div
      className={`orynez-curtain ${phase === "exit" ? "is-exit" : ""}`}
      aria-hidden="true"
    >
      <div className="orynez-curtain-shard shard-a" />
      <div className="orynez-curtain-shard shard-b" />
      <div className="orynez-curtain-shard shard-c" />
      <div className="orynez-curtain-particles" aria-hidden="true">
        {Array.from({ length: 26 }).map((_, i) => (
          <span key={i} style={{ left: `${(i * 37) % 100}%`, top: `${(i * 53) % 100}%`, animationDelay: `${(i % 9) * 0.16}s`, width: 3 + (i % 4) * 2, height: 3 + (i % 4) * 2 }} />
        ))}
      </div>
      <div className="orynez-curtain-slash slash-1" aria-hidden="true" />
      <div className="orynez-curtain-slash slash-2" aria-hidden="true" />
      <div className="orynez-curtain-center">
        <div className="orynez-curtain-stage">
          <div className="orynez-curtain-glow" aria-hidden="true" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={ORYNEZ_LOGO_3D} alt="" className="orynez-curtain-logo" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={ORYNEZ_LOGO_3D} alt="" aria-hidden="true" className="orynez-curtain-logo orynez-curtain-sweep" />
          <div className="orynez-curtain-shadow" aria-hidden="true" />
        </div>
        <div className="orynez-curtain-word">
          {"ORYNEZ".split("").map((letter, index) => (
            <span key={index} style={{ animationDelay: `${0.38 + index * 0.07}s` }}>
              {letter}
            </span>
          ))}
        </div>
        <div className="orynez-curtain-line" />
      </div>
    </div>,
    document.body
  );
}
