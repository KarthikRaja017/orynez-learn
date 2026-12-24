"use client";
import React, { useEffect, useRef, useState } from "react";
import { CHARACTER } from "./character-data";

/* One approved 3D Orynez character roaming the whole website + Learn.
   He travels along the bottom, runs to the other side as you scroll,
   and jumps between sections. Nobody touches his chest logo: he
   presses it himself with his full hand palm flat on the logo (press pose) and transforms
   automatically about every 12 seconds, cycling base bot,
   web-slinger, astronaut, ninja and cape hero, doing each form's
   action in its action pose. Never shown in the loading intro.
   Decorative only: pointer-events none, never blocks text or clicks. */

const FORMS = ["base", "web", "astro", "ninja", "cape"] as const;
type Form = (typeof FORMS)[number];
type Phase = "idle" | "press" | "transform" | "action" | "jump" | "run";

export default function RoamingMascot() {
  const [ready, setReady] = useState(false);
  const [form, setForm] = useState<Form>("base");
  const [phase, setPhase] = useState<Phase>("idle");
  const [side, setSide] = useState<"left" | "right">("right");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const busy = useRef(false);
  const formRef = useRef<Form>("base");

  /* appear only after the opening loading intro is gone */
  useEffect(() => {
    const check = () => {
      if (!document.querySelector(".orynez-curtain")) setReady(true);
    };
    const t1 = setTimeout(check, 2300);
    const t2 = setTimeout(() => setReady(true), 3600);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  /* roam: change side per scroll section, jump on section change */
  useEffect(() => {
    if (!ready) return;
    let last = -1;
    const onScroll = () => {
      const idx = Math.floor(window.scrollY / (window.innerHeight * 0.9));
      if (idx !== last) {
        const first = last === -1;
        last = idx;
        setSide(idx % 2 === 0 ? "right" : "left");
        if (!first && !busy.current) {
          setPhase("jump");
          timers.current.push(setTimeout(() => setPhase("idle"), 900));
        }
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [ready]);

  /* he presses his own chest logo and transforms every ~12 seconds */
  useEffect(() => {
    if (!ready) return;
    const cycle = () => {
      if (busy.current || document.hidden) return;
      busy.current = true;
      setPhase("press");
      timers.current.push(setTimeout(() => {
        const next = FORMS[(FORMS.indexOf(formRef.current) + 1) % FORMS.length];
        formRef.current = next;
        setForm(next);
        setPhase("transform");
        timers.current.push(setTimeout(() => setPhase("action"), 700));
        timers.current.push(setTimeout(() => {
          setPhase("idle");
          busy.current = false;
        }, 3600));
      }, 1150));
    };
    const first = setTimeout(cycle, 6000);
    const every = setInterval(cycle, 12000);
    return () => { clearTimeout(first); clearInterval(every); };
  }, [ready]);

  if (!ready) return null;
  const pose = phase === "press" ? "press" : phase === "action" || phase === "jump" || phase === "run" ? "action" : "front";
  return (
    <div className={`roam roam-${side}`} aria-hidden="true">
      <div className={`roam-act roam-act-${phase} roam-form-${form}`}>
        {form === "web" && phase === "action" ? <span className="roam-webline" /> : null}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="roam-img" src={CHARACTER[form][pose]} alt="" draggable={false} />
        <span className="roam-glow" />
        <span className="roam-shadow" />
        <span className="roam-spark">
          {Array.from({ length: 10 }).map((_, i) => (
            <i key={i} style={{ "--p": i } as React.CSSProperties} />
          ))}
        </span>
      </div>
    </div>
  );
}
