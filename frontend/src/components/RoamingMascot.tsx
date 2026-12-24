"use client";
import React, { useEffect, useRef, useState } from "react";
import { CHARACTER } from "./character-data";

/* Approved 3D Orynez character, kept in ONE place only: the right
   side of the What We Build section, standing on a small 3D platform scene
   (glass cubes, floor, contact shadow) built into that visual.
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

  const drops = Array.from({ length: 38 }, (_, i) => i);
  const stars = Array.from({ length: 42 }, (_, i) => i);
  const leaves = Array.from({ length: 12 }, (_, i) => i);
  const motes = Array.from({ length: 22 }, (_, i) => i);

  return (
    <aside
      ref={stageRef}
      className={`char-scene-wrap char-mood-${form} char-phase-${phase}`}
      aria-hidden="true">
      {/* cinematic background scene, mood changes with his form:
          base violet fog, web city rain, astro stars and space fog,
          ninja mist wind leaves, cape clouds and wind */}
      <span className="char-scene-glow" />
      <span className="char-city" />
      <span className="char-scene-grid" />
      <span className="char-stars">
        {stars.map((i) => (
          <i
            key={i}
            style={
              {
                left: `${(i * 37) % 100}%`,
                top: `${(i * 23) % 62}%`,
                animationDelay: `${(i % 7) * 0.45}s`,
              } as React.CSSProperties
            }
          />
        ))}
      </span>
      <span className="char-clouds">
        <i className="char-cloud char-cloud-a" />
        <i className="char-cloud char-cloud-b" />
        <i className="char-cloud char-cloud-c" />
        <i className="char-cloud char-cloud-d" />
      </span>
      <span className="char-rain">
        {drops.map((i) => (
          <i
            key={i}
            style={
              {
                left: `${(i * 29) % 104}%`,
                animationDelay: `${(i % 13) * 0.14}s`,
                animationDuration: `${0.62 + (i % 5) * 0.09}s`,
              } as React.CSSProperties
            }
          />
        ))}
      </span>
      <span className="char-leaves">
        {leaves.map((i) => (
          <i
            key={i}
            style={
              {
                left: `${(i * 41) % 96}%`,
                animationDelay: `${(i % 6) * 0.9}s`,
                animationDuration: `${4.6 + (i % 4)}s`,
              } as React.CSSProperties
            }
          />
        ))}
      </span>
      <span className="char-motes">
        {motes.map((i) => (
          <i
            key={i}
            style={
              {
                left: `${(i * 47) % 100}%`,
                bottom: `${(i * 19) % 55}%`,
                animationDelay: `${(i % 8) * 0.7}s`,
              } as React.CSSProperties
            }
          />
        ))}
      </span>
      <span className="char-wind">
        {Array.from({ length: 7 }, (_, i) => (
          <i
            key={i}
            style={
              {
                top: `${14 + i * 11}%`,
                animationDelay: `${i * 0.65}s`,
              } as React.CSSProperties
            }
          />
        ))}
      </span>
      <span className="char-fog char-fog-a" />
      <span className="char-fog char-fog-b" />
      <span className="char-fog char-fog-c" />
      <span className="char-intro-flash" key={form} />
      <div className={`char-stage ${ready ? "char-in" : ""}`}>
        <span className="char-cube char-cube-a" />
        <span className="char-cube char-cube-b" />
        <span className="char-cube char-cube-c" />
        <span className="char-panel char-panel-a" />
        <span className="char-panel char-panel-b" />
        <span className="char-floor" />
        <span className="char-platform" />
        {phase === "action" && form === "web" && (
          <span className="char-webline" />
        )}
        <span className={`char-shadow char-shadow-${phase}`} />
        <div className={`char-actor char-${phase} char-form-${form}`}>
          <span className="char-rim" />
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
      <span className="char-fog char-fog-front" />
    </aside>
  );
}
