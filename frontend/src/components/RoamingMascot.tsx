"use client";
import React, { useEffect, useRef, useState } from "react";
import { ORYNEZ_LOGO_3D } from "@/site/logo3d-data";

/* One roaming 3D-feel Orynez character for the whole website + Learn.
   Layered CSS 3D (preserve-3d, depth, rotation, shadows), no flat image.
   He travels along the bottom, changes side as you scroll sections,
   runs and jumps. Press the Orynez logo button on his chest and he
   transforms: web-slinger, astronaut, ninja, cape hero, back to base.
   Original characters only. Never shown in the loading intro. */

const FORMS = ["base", "web", "astro", "ninja", "cape"] as const;
type Form = (typeof FORMS)[number];
const LABEL: Record<Form, string> = {
  base: "Orynez bot. Press my logo to transform me",
  web: "Web-slinger form. Press my logo again",
  astro: "Astronaut form. Press my logo again",
  ninja: "Ninja form. Press my logo again",
  cape: "Cape hero form. Press my logo again",
};

export default function RoamingMascot() {
  const [ready, setReady] = useState(false);
  const [form, setForm] = useState<Form>("base");
  const [action, setAction] = useState("idle");
  const [side, setSide] = useState<"left" | "right">("right");
  const [moving, setMoving] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const busy = useRef(false);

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
          setMoving(true); setAction("jump");
          timers.current.push(setTimeout(() => { setAction("idle"); setMoving(false); }, 900));
        }
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    /* gentle wander along the bottom */
    const wander = setInterval(() => {
      if (busy.current || document.hidden) return;
      setMoving(true); setAction("run");
      setSide((s) => (s === "right" ? "left" : "right"));
      timers.current.push(setTimeout(() => { setAction("idle"); setMoving(false); }, 2600));
    }, 14000);
    return () => { window.removeEventListener("scroll", onScroll); clearInterval(wander); };
  }, [ready]);

  const transform = () => {
    if (busy.current) return;
    busy.current = true;
    const next = FORMS[(FORMS.indexOf(form) + 1) % FORMS.length];
    setForm(next);
    setAction("transform");
    timers.current.push(setTimeout(() => {
      setAction(next === "base" ? "jump" : next);
    }, 650));
    timers.current.push(setTimeout(() => {
      setAction("idle"); busy.current = false;
    }, 3400));
  };

  if (!ready) return null;
  return (
    <div className={`roam roam-${side} ${moving ? "roam-moving" : ""}`} aria-hidden={false}>
      <div className={`roam-act roam-act-${action}`}>
        <div className={`roam-char roam-form-${form}`}>
          <span className="roam-webline" />
          <span className="roam-cape" />
          <span className="roam-jet"><i /><i /></span>
          <span className="roam-arm roam-arm-l" />
          <span className="roam-arm roam-arm-r" />
          <span className="roam-leg roam-leg-l" />
          <span className="roam-leg roam-leg-r" />
          <span className="roam-body">
            <span className="roam-antenna"><i /></span>
            <span className="roam-helmet" />
            <span className="roam-band" />
            <span className="roam-face">
              <i className="roam-eye roam-eye-l" /><i className="roam-eye roam-eye-r" />
              <i className="roam-mouth" />
            </span>
            <button type="button" className="roam-chest" onClick={transform}
              aria-label={LABEL[form]} title={LABEL[form]}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={ORYNEZ_LOGO_3D} alt="" draggable={false} />
            </button>
            <span className="roam-belt" />
          </span>
          <span className="roam-shadow" />
          <span className="roam-spark">{Array.from({ length: 8 }).map((_, i) => <i key={i} style={{ "--p": i } as React.CSSProperties} />)}</span>
        </div>
      </div>
    </div>
  );
}
