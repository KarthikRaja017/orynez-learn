"use client";
import React, { useEffect, useRef, useState } from "react";
import { CHARACTER } from "./character-data";

/* Approved 3D Orynez character, living INSIDE the page content.
   No fixed overlay: the hero variant is a scene stage layered between
   the hero waves and the hero copy/visual grid, so he walks a floor
   lane across the hero, passes behind the copy and glass cards, and
   is grounded by a contact shadow + floor reflection that track his
   height. The peek variant is a smaller in-section appearance anchored
   inside a section, behind its cards.
   He presses his own chest logo with his full palm and transforms
   automatically about every 12 seconds (base, web-slinger, astronaut,
   ninja, cape hero), each action staying inside the scene bounds.
   Never shown in the loading intro. Decorative only: pointer-events
   none, aria-hidden, never blocks text or clicks. */

const FORMS = ["base", "web", "astro", "ninja", "cape"] as const;
type Form = (typeof FORMS)[number];
type Phase = "walk" | "press" | "transform" | "action" | "land";

const PRESS_MS = 1150;
const TRANSFORM_MS = 700;
const ACTION_MS = 2900;
const LAND_MS = 480;
const CYCLE_MS = 12000;
const FIRST_PRESS_MS = 6000;
const WALK_LOOP_MS = 27000; // one full floor loop: front lane out, back lane home

const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

/* appear only after the opening loading intro curtain is gone */
function useAfterCurtain() {
  const [ready, setReady] = useState(false);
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
  return ready;
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
}

type Props = {
  variant?: "hero" | "peek";
  /* peek only: which approved form stands in that section */
  form?: Form;
  /* peek only: placement class defined in globals.css (roam-place-*) */
  className?: string;
};

export default function RoamingMascot({
  variant = "hero",
  form: peekForm = "base",
  className = "",
}: Props) {
  const ready = useAfterCurtain();
  const reduced = useReducedMotion();
  const [form, setForm] = useState<Form>("base");
  const [phase, setPhase] = useState<Phase>("walk");

  const sceneRef = useRef<HTMLDivElement>(null);
  const actorRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLSpanElement>(null);
  const reflectRef = useRef<HTMLSpanElement>(null);
  const lineRef = useRef<HTMLSpanElement>(null);
  const backRef = useRef<HTMLDivElement>(null);
  const floorRef = useRef<HTMLDivElement>(null);
  const lipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (variant !== "hero" || !ready) return;
    const scene = sceneRef.current;
    const actor = actorRef.current;
    const body = bodyRef.current;
    const shadow = shadowRef.current;
    const reflect = reflectRef.current;
    const line = lineRef.current;
    if (!scene || !actor || !body || !shadow || !reflect || !line) return;

    /* --- engine state (refs only; React state changes per phase) --- */
    let raf = 0;
    let last = performance.now();
    let clock = 0; // active milliseconds; pauses offscreen / hidden tab
    let mode: Phase = "walk";
    let modeStart = 0;
    let nextPress = FIRST_PRESS_MS;
    let theta = 0.5; // floor-loop angle: x = .5+.36sin, depth = .5+.5cos
    let stepPhase = 0;
    let lastXpx: number | null = null;
    let faceY = 0; // smoothed rotateY, degrees
    let blurStep = -1;
    let formNow: Form = "base";
    const start = { x: 0.67, depth: 0.94 }; // where press/action began
    const from = { x: 0.67, depth: 0.94 }; // action origin, fixed at action start
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    let visible = true;

    const setMode = (m: Phase) => {
      mode = m;
      modeStart = clock;
      setPhase(m);
    };

    const onMouse = (e: MouseEvent) => {
      mouse.tx = clamp((e.clientX / window.innerWidth) * 2 - 1, -1, 1);
      mouse.ty = clamp((e.clientY / window.innerHeight) * 2 - 1, -1, 1);
    };
    if (!reduced) window.addEventListener("mousemove", onMouse, { passive: true });
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
        last = performance.now();
      },
      { threshold: 0.02 },
    );
    io.observe(scene);

    const frame = (nowMs: number) => {
      raf = requestAnimationFrame(frame);
      const dt = clamp(nowMs - last, 0, 50);
      last = nowMs;
      if (!visible || document.hidden) return;
      if (!reduced) clock += dt;

      const W = scene.clientWidth;
      const H = scene.clientHeight;
      if (!W || !H) return;
      const actorW = actor.offsetWidth;
      const actorH = actor.offsetHeight;

      /* --- mode timeline: walk -> palm press -> transform -> action --- */
      if (!reduced) {
        const tMode = clock - modeStart;
        if (mode === "walk" && clock >= nextPress) {
          start.x = 0.5 + 0.36 * Math.sin(theta);
          start.depth = 0.5 + 0.5 * Math.cos(theta);
          setMode("press");
        } else if (mode === "press" && tMode >= PRESS_MS) {
          formNow = FORMS[(FORMS.indexOf(formNow) + 1) % FORMS.length];
          setForm(formNow);
          setMode("transform");
        } else if (mode === "transform" && tMode >= TRANSFORM_MS) {
          from.x = start.x;
          from.depth = start.depth;
          setMode("action");
        } else if (mode === "action" && tMode >= ACTION_MS) {
          /* resume the walk loop from wherever the action left him */
          const s = clamp((start.x - 0.5) / 0.36, -1, 1);
          theta = start.depth >= 0.5 ? Math.asin(s) : Math.PI - Math.asin(s);
          setMode("land");
        } else if (mode === "land" && tMode >= LAND_MS) {
          nextPress = clock + (CYCLE_MS - PRESS_MS - TRANSFORM_MS - ACTION_MS - LAND_MS);
          setMode("walk");
        }
      }

      /* --- pose in scene space: x/depth are 0..1, h is px above floor --- */
      let x = 0.5 + 0.36 * Math.sin(theta);
      let depth = 0.5 + 0.5 * Math.cos(theta);
      let h = 0;
      let rotZ = 0;
      let squashY = 1;
      let spinY: number | null = null;
      let faceTarget = 34 * Math.cos(theta); // turn toward travel direction
      let lineOpacity = 0;
      const tMode = clock - modeStart;

      if (reduced) {
        x = 0.7;
        depth = 0.62;
        faceTarget = -14;
      } else if (mode === "walk") {
        theta += (dt / WALK_LOOP_MS) * Math.PI * 2;
        x = 0.5 + 0.36 * Math.sin(theta);
        depth = 0.5 + 0.5 * Math.cos(theta);
        faceTarget = 34 * Math.cos(theta);
      } else if (mode === "press") {
        x = start.x;
        depth = start.depth;
        faceTarget = 0; // square to the viewer, palm flat on the logo
        const t = clamp(tMode / PRESS_MS, 0, 1);
        squashY = 1 - 0.07 * Math.sin(Math.PI * clamp(t * 1.15, 0, 1));
        h = 4 * Math.sin(Math.PI * t);
      } else if (mode === "transform") {
        x = start.x;
        depth = start.depth;
        const t = clamp(tMode / TRANSFORM_MS, 0, 1);
        spinY = 720 * easeOut(t);
        squashY = 1 + 0.16 * Math.sin(Math.PI * t);
        h = 26 * Math.sin(Math.PI * t);
      } else if (mode === "land") {
        x = start.x;
        depth = start.depth;
        faceTarget = 0;
        const t = clamp(tMode / LAND_MS, 0, 1);
        squashY = 1 - 0.15 * Math.sin(Math.PI * Math.min(t * 1.5, 1)) * (1 - t * 0.4);
      } else {
        /* action: every trajectory starts and ends inside the scene,
           on the floor, and hands its end spot back to the walk loop */
        const t = clamp(tMode / ACTION_MS, 0, 1);
        const otherX = from.x < 0.5 ? 0.79 : 0.21;
        const otherDepth = 1 - from.depth;
        if (formNow === "base") {
          h = H * 0.15 * Math.abs(Math.sin(t * Math.PI * 2)) * (1 - t * 0.25);
          x = from.x + 0.035 * Math.sin(t * Math.PI * 2);
          depth = from.depth;
          faceTarget = 18 * Math.sin(t * Math.PI * 2);
          squashY = 1 - 0.08 * Math.max(0, Math.cos(t * Math.PI * 4)) * (t < 0.95 ? 1 : 0);
        } else if (formNow === "web") {
          /* pendulum swing from a web line anchored at the top of the hero */
          const anchorX = clamp(from.x, 0.3, 0.7);
          const swing = Math.sin((t * 2 - 1) * Math.PI * 0.5); // -1..1 eased
          const arcX = anchorX + 0.27 * swing * (from.x < 0.5 ? 1 : -1);
          const arcH = H * (0.16 + 0.3 * (1 - Math.abs(swing)));
          const blend = Math.min(easeOut(clamp(t / 0.16, 0, 1)), easeOut(clamp((1 - t) / 0.16, 0, 1)));
          x = lerp(from.x, arcX, blend);
          h = arcH * blend;
          depth = lerp(from.depth, 0.55, blend);
          rotZ = -16 * swing * (from.x < 0.5 ? 1 : -1);
          faceTarget = 26 * Math.cos(t * Math.PI);
          lineOpacity = blend;
          /* draw the line from the hero-top anchor to his raised hand */
          const handX = x * W + actorW * 0.3;
          const floorBottom = H * (0.07 + 0.085 * (1 - depth));
          const handY = H - floorBottom - h - actorH * 0.92;
          const ax = anchorX * W;
          const ay = H * 0.04;
          const dx = handX - ax;
          const dy = handY - ay;
          line.style.height = `${Math.hypot(dx, dy)}px`;
          line.style.transform = `translate3d(${ax}px, ${ay}px, 0) rotate(${-Math.atan2(dx, dy)}rad)`;
        } else if (formNow === "astro") {
          const lift = Math.pow(Math.sin(Math.PI * t), 0.85);
          h = H * 0.34 * lift + 6 * Math.sin(clock / 420) * lift;
          x = from.x + 0.15 * Math.sin(t * Math.PI * 2) * (from.x < 0.5 ? 1 : -1);
          depth = clamp(from.depth + 0.12 * Math.sin(t * Math.PI), 0.08, 0.95);
          rotZ = 11 * Math.sin(t * Math.PI * 2);
          faceTarget = 20 * Math.cos(t * Math.PI * 2);
        } else if (formNow === "ninja") {
          const e = easeInOut(t);
          x = lerp(from.x, otherX, e);
          depth = lerp(from.depth, otherDepth, e);
          h = H * 0.09 * Math.abs(Math.sin(t * Math.PI * 2));
          faceTarget = 40 * (otherX > from.x ? 1 : -1);
          rotZ = 7 * (otherX > from.x ? 1 : -1) * Math.sin(Math.PI * t);
          if (t >= 0.985) {
            start.x = otherX;
            start.depth = otherDepth;
          }
        } else {
          /* cape: one banked arc across the scene to the other lane */
          const e = easeInOut(t);
          x = lerp(from.x, otherX, e);
          depth = lerp(from.depth, otherDepth, e);
          h = H * 0.37 * Math.sin(Math.PI * t);
          faceTarget = 34 * (otherX > from.x ? 1 : -1);
          rotZ = 15 * (otherX > from.x ? 1 : -1) * Math.sin(t * Math.PI * 2);
          if (t >= 0.985) {
            start.x = otherX;
            start.depth = otherDepth;
          }
        }
        x = clamp(x, 0.1, 0.9);
        depth = clamp(depth, 0.05, 0.97);
        h = clamp(h, 0, H * 0.55);
      }

      /* --- ground the pose: floor lane, depth scale, step bob --- */
      const scale = 0.7 + 0.42 * depth; // back lane smaller, front lane larger
      const floorBottom = H * (0.07 + 0.085 * (1 - depth));
      const xPx = clamp(x * W, actorW * 0.44, W - actorW * 0.44);
      if (lastXpx !== null && mode === "walk" && !reduced) {
        stepPhase += Math.abs(xPx - lastXpx) / 44; // bob synced to distance
      }
      lastXpx = xPx;
      const bob = mode === "walk" && !reduced ? Math.abs(Math.sin(stepPhase * Math.PI)) * 7 * scale : 0;
      const stepTilt = mode === "walk" && !reduced ? Math.sin(stepPhase * Math.PI) * 2.4 : 0;
      if (mode === "walk") squashY = 1 - 0.025 * Math.cos(stepPhase * Math.PI * 2);

      /* parallax: backdrop, floor, actor and front lip at different depths;
         scroll moves the whole scene layers against the hero copy */
      mouse.x = lerp(mouse.x, mouse.tx, 0.045);
      mouse.y = lerp(mouse.y, mouse.ty, 0.045);
      const rect = scene.getBoundingClientRect();
      const scrollP = clamp(-rect.top / Math.max(H, 1), 0, 1);
      const parX = mouse.x * (5 + 11 * depth);
      const parY = mouse.y * 4 * depth - scrollP * 26 * depth;

      actor.style.transform =
        `translate3d(${xPx - actorW / 2 + parX}px, ${-(floorBottom + h + bob) + parY}px, 0)`;
      faceY = lerp(faceY, faceTarget, reduced ? 1 : 0.08);
      body.style.transform =
        `rotateY(${spinY ?? faceY}deg) rotateZ(${rotZ + stepTilt}deg) ` +
        `scale(${scale * (2 - squashY) ** 0.5}, ${scale * squashY})`;

      /* contact shadow + reflection stay on the floor, shrink and fade
         as he rises, so height reads against the ground */
      const air = clamp(h / (H * 0.42), 0, 1);
      const shScale = scale * (1 - 0.52 * air);
      shadow.style.transform =
        `translate3d(${xPx + parX * 0.85}px, ${-floorBottom + parY * 0.7}px, 0) ` +
        `translate(-50%, 50%) scale(${shScale}, ${shScale})`;
      shadow.style.opacity = `${0.55 * (1 - 0.62 * air) * (0.55 + 0.45 * depth)}`;
      reflect.style.transform =
        `translate3d(${xPx - actorW / 2 + parX * 0.9}px, ${actorH - floorBottom + 4 + parY * 0.75}px, 0) ` +
        `scale(${scale * (1 - 0.3 * air)}, ${scale})`;
      reflect.style.opacity = `${0.2 * (1 - 0.75 * air) * (0.5 + 0.5 * depth)}`;
      line.style.opacity = `${lineOpacity}`;

      /* depth-of-field: a whisper of blur on the back lane only */
      const step = depth < 0.22 ? 2 : depth < 0.42 ? 1 : 0;
      if (step !== blurStep) {
        blurStep = step;
        body.style.filter = step ? `blur(${step * 0.45}px) brightness(${1 - step * 0.03})` : "";
      }

      if (backRef.current)
        backRef.current.style.transform =
          `translate3d(${mouse.x * -16}px, ${mouse.y * -10 + scrollP * 34}px, 0)`;
      if (floorRef.current)
        floorRef.current.style.transform =
          `translate3d(${mouse.x * -7}px, ${scrollP * 16}px, 0) rotateX(63deg)`;
      if (lipRef.current)
        lipRef.current.style.transform =
          `translate3d(${mouse.x * 18}px, ${scrollP * -12}px, 0)`;
    };

    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("mousemove", onMouse);
    };
  }, [variant, ready, reduced]);

  if (variant === "peek") {
    return (
      <div
        className={`roam-peek ${className} ${ready ? "roam-in" : ""}`}
        aria-hidden="true">
        <span className="roam-peek-glow" />
        <span className="roam-peek-shadow" />
        <span className="roam-peek-reflect">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={CHARACTER[peekForm].front} alt="" draggable={false} />
        </span>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="roam-peek-img"
          src={CHARACTER[peekForm].front}
          alt=""
          draggable={false}
        />
      </div>
    );
  }

  const pose =
    phase === "press" ? "press" : phase === "action" ? "action" : "front";
  return (
    <div
      ref={sceneRef}
      className={`roam-scene ${ready ? "roam-in" : ""}`}
      aria-hidden="true">
      <div ref={backRef} className="roam-backdrop" />
      <div ref={floorRef} className="roam-floor" />
      <span ref={lineRef} className="roam-webline" />
      <span ref={shadowRef} className="roam-shadow" />
      <span ref={reflectRef} className="roam-reflect">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={CHARACTER[form][pose]} alt="" draggable={false} />
      </span>
      <div ref={actorRef} className="roam-actor">
        <div ref={bodyRef} className={`roam-body roam-phase-${phase}`}>
          <span className="roam-rim" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="roam-img"
            src={CHARACTER[form][pose]}
            alt=""
            draggable={false}
          />
          <span className="roam-glow" />
          <span className="roam-spark">
            {Array.from({ length: 10 }).map((_, i) => (
              <i key={i} style={{ "--p": i } as React.CSSProperties} />
            ))}
          </span>
        </div>
      </div>
      <div ref={lipRef} className="roam-frontlip" />
    </div>
  );
}
