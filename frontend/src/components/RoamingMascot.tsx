"use client";
import React, { useEffect, useRef, useState } from "react";
import { CHARACTER } from "./character-data";

/* Approved 3D Orynez character, kept in ONE place only: the right
   side of the What We Build section, on the clean website background
   with no scene or backdrop, so he reads as a real 3D character
   standing in the page itself.
   He never roams the site and never overlays other content.
   In that place he presses his own chest logo with his full palm
   and transforms automatically about every 12 seconds (base,
   web-slinger, astronaut, ninja, cape hero), each action staying
   inside the stage. Never shown in the loading intro.
   Decorative only: pointer-events none, aria-hidden. */

const FORMS = ["base", "web", "astro", "ninja", "cape"] as const;
type Form = (typeof FORMS)[number];
type Phase = "idle" | "press" | "transform" | "action";

const IDLE_MS = 6200;
const PRESS_MS = 1150;
const TRANSFORM_MS = 700;
const ACTION_MS = 2900;

export default function RoamingMascot() {
  const [ready, setReady] = useState(false);
  const [form, setForm] = useState<Form>("base");
  const [phase, setPhase] = useState<Phase>("idle");
  const stageRef = useRef<HTMLElement>(null);

  /* appear only after the opening loading intro curtain is gone */
  useEffect(() => {
    const check = () => {
      if (!document.querySelector(".orynez-curtain")) setReady(true);
    };
    const t1 = setTimeout(check, 2300);
    const t2 = setTimeout(() => setReady(true), 3600);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  /* auto cycle, paused while the stage is offscreen */
  useEffect(() => {
    if (!ready) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer: ReturnType<typeof setTimeout>;
    let visible = true;
    let formNow: Form = "base";
    let phaseNow: Phase = "idle";
    const step = () => {
      if (!visible || document.hidden) {
        timer = setTimeout(step, 900);
        return;
      }
      if (phaseNow === "idle") {
        phaseNow = "press";
        setPhase("press");
        timer = setTimeout(step, PRESS_MS);
      } else if (phaseNow === "press") {
        formNow = FORMS[(FORMS.indexOf(formNow) + 1) % FORMS.length];
        setForm(formNow);
        phaseNow = "transform";
        setPhase("transform");
        timer = setTimeout(step, TRANSFORM_MS);
      } else if (phaseNow === "transform") {
        phaseNow = "action";
        setPhase("action");
        timer = setTimeout(step, ACTION_MS);
      } else {
        phaseNow = "idle";
        setPhase("idle");
        timer = setTimeout(step, IDLE_MS);
      }
    };
    timer = setTimeout(step, 4200);
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    if (stageRef.current) io.observe(stageRef.current);
    return () => {
      clearTimeout(timer);
      io.disconnect();
    };
  }, [ready]);

  const pose =
    phase === "press" ? "press" : phase === "action" ? "action" : "front";

  return (
    <aside
      ref={stageRef}
      className={`char-scene-wrap char-mood-${form} char-phase-${phase}`}
      aria-hidden="true">
      <span className="char-speed" aria-hidden="true">{Array.from({length:6},(_,i)=>(<i key={i} style={{top:`${18+i*12}%`,animationDelay:`${i*0.09}s`}} />))}</span>
      <div className={`char-stage ${ready ? "char-in" : ""}`}>
        {phase === "action" && form === "web" && (
          <span className="char-webline" />
        )}
        <span className={`char-shadow char-shadow-${phase}`} />
        <div className={`char-actor char-${phase} char-form-${form}`}>
          <span className="char-rim" />
          {/* motion-blur ghost trails, visible only mid-action */}
          <img className="char-ghost char-ghost-1" src={CHARACTER[form][pose]} alt="" draggable={false} />
          <img className="char-ghost char-ghost-2" src={CHARACTER[form][pose]} alt="" draggable={false} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="char-img"
            src={CHARACTER[form][pose]}
            alt=""
            draggable={false}
          />
          <span className="char-glow" />
          <span className="char-spark">
            {Array.from({ length: 10 }).map((_, i) => (
              <i key={i} style={{ "--p": i } as React.CSSProperties} />
            ))}
          </span>
        </div>
      </div>
    </aside>
  );
}
