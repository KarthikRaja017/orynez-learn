"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ChevronLeft, ChevronRight, Gauge, Loader2, Maximize, Minimize, Pause,
  Play, RotateCcw, RotateCw, Volume2, VolumeX,
} from "lucide-react";
import { getToken } from "@/lib/api";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

export type PlayerEpisode = {
  id: string;
  title: string;
  playback_mode?: "stream" | "preview" | null;
  stream_url?: string | null;
  preview_url?: string | null;
  playback_token?: string | null;
  resume_seconds?: number;
  prev_episode_id?: string | null;
  next_episode_id?: string | null;
  progress?: { is_completed?: boolean } | null;
};

export type SaveResult = {
  progress_seconds: number;
  duration_seconds: number;
  percent: number;
  is_completed: boolean;
  auto_completed: boolean;
  certificate?: { certificate_id: string } | null;
};

export function fmtClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  const mm = h > 0 ? String(m).padStart(2, "0") : String(m);
  return `${h > 0 ? `${h}:` : ""}${mm}:${String(r).padStart(2, "0")}`;
}

/**
 * HTML5 player for streamed lessons: play/pause, seek, speed, fullscreen,
 * prev/next, and resume-from-where-you-stopped. Position is saved every
 * few seconds while playing, on pause/seek, and via sendBeacon when the
 * tab closes — so coming back always continues where the student stopped.
 * Falls back to the Drive preview embed when streaming is unavailable.
 */
export default function VideoPlayer({
  ep,
  onSaved,
  onTimeUpdate,
}: {
  ep: PlayerEpisode;
  onSaved?: (r: SaveResult) => void;
  onTimeUpdate?: (seconds: number) => void;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const lastSavedRef = useRef(-1);
  const resumeAppliedRef = useRef(false);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [usePreview, setUsePreview] = useState(ep.playback_mode !== "stream" || !ep.stream_url);
  const [playing, setPlaying] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [ended, setEnded] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [speedOpen, setSpeedOpen] = useState(false);
  const [muted, setMuted] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [resumeChip, setResumeChip] = useState<number | null>(null);
  const [streamError, setStreamError] = useState("");

  const resumeAt = ep.resume_seconds ?? 0;

  /* ---------- progress saving ---------- */
  const save = useCallback(
    (force = false) => {
      const v = videoRef.current;
      if (!v || !Number.isFinite(v.duration) || v.duration <= 0) return;
      const position = Math.floor(v.currentTime);
      if (!force && Math.abs(position - lastSavedRef.current) < 4) return;
      lastSavedRef.current = position;
      const token = getToken();
      fetch(`${API}/api/student/progress`, {
        method: "POST",
        keepalive: true,
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          episode_id: ep.id,
          position_seconds: position,
          duration_seconds: Math.floor(v.duration),
        }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((j) => {
          if (j?.data) onSaved?.(j.data as SaveResult);
        })
        .catch(() => undefined);
    },
    [ep.id, onSaved]
  );

  const saveBeacon = useCallback(() => {
    const v = videoRef.current;
    if (!v || !Number.isFinite(v.duration) || v.duration <= 0) return;
    const payload = JSON.stringify({
      episode_id: ep.id,
      position_seconds: Math.floor(v.currentTime),
      duration_seconds: Math.floor(v.duration),
      token: ep.playback_token || undefined,
    });
    try {
      navigator.sendBeacon(
        `${API}/api/student/progress/beacon`,
        new Blob([payload], { type: "application/json" })
      );
    } catch {
      /* keepalive fetch in save() is the fallback path */
    }
  }, [ep.id, ep.playback_token]);

  // Periodic save while playing.
  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => save(), 5000);
    return () => clearInterval(t);
  }, [playing, save]);

  // Save when the tab is hidden/closed or the page unmounts.
  useEffect(() => {
    const onHide = () => saveBeacon();
    const onVis = () => {
      if (document.visibilityState === "hidden") saveBeacon();
    };
    window.addEventListener("pagehide", onHide);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.removeEventListener("pagehide", onHide);
      document.removeEventListener("visibilitychange", onVis);
      saveBeacon();
    };
  }, [saveBeacon]);

  useEffect(() => {
    const onFs = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  /* ---------- controls ---------- */
  const togglePlay = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused || v.ended) {
      void v.play().catch(() => undefined);
    } else {
      v.pause();
    }
  }, []);

  const seekBy = useCallback((delta: number) => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = Math.min(Math.max(0, v.currentTime + delta), v.duration || 0);
  }, []);

  const pokeControls = useCallback(() => {
    setControlsVisible(true);
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    hideTimerRef.current = setTimeout(() => setControlsVisible(false), 2800);
  }, []);

  function onLoadedMetadata() {
    const v = videoRef.current;
    if (!v) return;
    setDuration(v.duration || 0);
    v.playbackRate = speed;
    if (!resumeAppliedRef.current) {
      resumeAppliedRef.current = true;
      if (resumeAt >= 5 && resumeAt < (v.duration || 0) - 2) {
        v.currentTime = resumeAt;
        setCurrent(resumeAt);
        setResumeChip(resumeAt);
        lastSavedRef.current = resumeAt;
      }
      // The student already clicked "play" to get here — start playing.
      // If the browser blocks autoplay, the big play button stays up.
      void v.play().catch(() => undefined);
    }
  }

  function startOver() {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = 0;
    setResumeChip(null);
    lastSavedRef.current = -1;
    save(true);
    void v.play().catch(() => undefined);
  }

  function onVideoError() {
    // Streaming failed (e.g. Drive credential not configured yet) —
    // fall back to the preview embed when we have one.
    if (ep.preview_url) {
      setUsePreview(true);
    } else {
      setStreamError(
        "This video could not be loaded. Check your connection and try again, or ask your administrator to verify the video link."
      );
    }
  }

  if (usePreview) {
    return (
      <div className="relative overflow-hidden rounded-2xl bg-slate-950 shadow-pop ring-4 ring-white">
        {ep.preview_url ? (
          <iframe
            src={ep.preview_url}
            className="aspect-video w-full"
            allow="autoplay; fullscreen"
            allowFullScreen
            title={ep.title}
          />
        ) : (
          <div className="flex aspect-video w-full items-center justify-center px-6 text-center text-sm text-white/80">
            {streamError || "No playable video is linked to this lesson yet."}
          </div>
        )}
      </div>
    );
  }

  const pct = duration > 0 ? Math.min(100, (current / duration) * 100) : 0;
  const showChrome = controlsVisible || !playing;

  return (
    <div
      ref={wrapRef}
      data-testid="video-player"
      className="group relative overflow-hidden rounded-2xl bg-slate-950 shadow-pop ring-4 ring-white"
      onMouseMove={pokeControls}
      onTouchStart={pokeControls}
    >
      <video
        ref={videoRef}
        src={ep.stream_url ? `${API}${ep.stream_url}` : undefined}
        className="aspect-video w-full bg-slate-950"
        playsInline
        preload="metadata"
        onClick={togglePlay}
        onLoadedMetadata={onLoadedMetadata}
        onPlay={() => {
          setPlaying(true);
          setEnded(false);
          pokeControls();
        }}
        onPause={() => {
          setPlaying(false);
          setControlsVisible(true);
          save(true);
        }}
        onWaiting={() => setWaiting(true)}
        onPlaying={() => setWaiting(false)}
        onTimeUpdate={() => {
          const v = videoRef.current;
          if (!v) return;
          setCurrent(v.currentTime);
          onTimeUpdate?.(v.currentTime);
        }}
        onSeeked={() => save(true)}
        onEnded={() => {
          setEnded(true);
          setPlaying(false);
          save(true);
        }}
        onError={onVideoError}
        aria-label={ep.title}
      />

      {/* Resume chip */}
      {resumeChip !== null && (
        <div className="absolute left-3 top-3 z-20 flex max-w-[calc(100%-1.5rem)] flex-wrap items-center gap-2 rounded-full bg-slate-950/80 py-1.5 pl-4 pr-1.5 text-sm font-semibold text-white shadow-lift backdrop-blur">
          <span>
            Continue from <span className="tabular-nums text-violet-300">{fmtClock(resumeChip)}</span>
          </span>
          <button
            type="button"
            onClick={startOver}
            className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold transition hover:bg-white/25 active:scale-[0.97]"
          >
            Start over
          </button>
          <button
            type="button"
            aria-label="Dismiss resume message"
            onClick={() => setResumeChip(null)}
            className="rounded-full px-2 py-1 text-xs font-bold text-white/70 transition hover:text-white"
          >
            ✕
          </button>
        </div>
      )}

      {/* Buffering spinner */}
      {waiting && playing && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
          <Loader2 className="h-12 w-12 animate-spin text-white/90" />
        </div>
      )}

      {/* Big play / replay overlay */}
      {!playing && !ended && (
        <button
          type="button"
          onClick={togglePlay}
          aria-label={resumeAt >= 5 ? `Continue from ${fmtClock(resumeAt)}` : "Play lesson"}
          className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-slate-950/35 transition hover:bg-slate-950/45"
        >
          <span className="bg-rainbow-gradient flex h-16 w-16 items-center justify-center rounded-full text-white shadow-glow transition hover:scale-105 sm:h-20 sm:w-20">
            <Play className="ml-1 h-8 w-8 fill-current" />
          </span>
          <span className="rounded-full bg-slate-950/70 px-4 py-1.5 text-sm font-bold text-white backdrop-blur">
            {resumeAt >= 5 ? `Continue from ${fmtClock(resumeAt)}` : "Play lesson"}
          </span>
        </button>
      )}

      {/* Ended overlay */}
      {ended && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-slate-950/60 px-6 text-center">
          <p className="font-display text-xl font-extrabold text-white">Lesson finished</p>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                const v = videoRef.current;
                if (v) {
                  v.currentTime = 0;
                  void v.play().catch(() => undefined);
                }
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-bold text-white backdrop-blur transition hover:bg-white/25 active:scale-[0.97]"
            >
              <RotateCcw className="h-4 w-4" /> Watch again
            </button>
            {ep.next_episode_id && (
              <Link
                href={`/watch/${ep.next_episode_id}`}
                className="bg-rainbow-gradient inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-extrabold text-white shadow-glow transition hover:brightness-110 active:scale-[0.97]"
              >
                Next lesson <ChevronRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Control bar */}
      <div
        className={`absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-slate-950/90 via-slate-950/60 to-transparent px-3 pb-2.5 pt-10 transition-opacity duration-300 sm:px-4 ${
          showChrome ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        {/* Seek bar */}
        <input
          type="range"
          min={0}
          max={duration || 0}
          step={0.1}
          value={Math.min(current, duration || 0)}
          aria-label="Seek"
          onChange={(e) => {
            const v = videoRef.current;
            const t = Number(e.target.value);
            setCurrent(t);
            if (v) v.currentTime = t;
          }}
          className="h-1.5 w-full cursor-pointer appearance-none rounded-full outline-none [&::-moz-range-thumb]:h-3.5 [&::-moz-range-thumb]:w-3.5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-white [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow"
          style={{
            background: `linear-gradient(to right, #8b5cf6 0%, #ec4899 ${pct}%, rgba(255,255,255,0.28) ${pct}%)`,
          }}
        />
        <div className="mt-1.5 flex items-center gap-1 text-white sm:gap-1.5">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={playing ? "Pause" : "Play"}
            className="rounded-full p-2 transition hover:bg-white/15 active:scale-95"
          >
            {playing ? <Pause className="h-5 w-5 fill-current" /> : <Play className="h-5 w-5 fill-current" />}
          </button>
          <button
            type="button"
            onClick={() => seekBy(-10)}
            aria-label="Back 10 seconds"
            className="hidden rounded-full p-2 transition hover:bg-white/15 active:scale-95 sm:block"
          >
            <RotateCcw className="h-4.5 w-4.5" />
          </button>
          <button
            type="button"
            onClick={() => seekBy(10)}
            aria-label="Forward 10 seconds"
            className="hidden rounded-full p-2 transition hover:bg-white/15 active:scale-95 sm:block"
          >
            <RotateCw className="h-4.5 w-4.5" />
          </button>
          <span className="ml-1 whitespace-nowrap text-xs font-semibold tabular-nums sm:text-[13px]">
            {fmtClock(current)} <span className="text-white/60">/ {fmtClock(duration)}</span>
          </span>

          <span className="flex-1" />

          {ep.prev_episode_id && (
            <Link
              href={`/watch/${ep.prev_episode_id}`}
              aria-label="Previous lesson"
              className="rounded-full p-2 transition hover:bg-white/15 active:scale-95"
            >
              <ChevronLeft className="h-5 w-5" />
            </Link>
          )}
          {ep.next_episode_id && (
            <Link
              href={`/watch/${ep.next_episode_id}`}
              aria-label="Next lesson"
              className="rounded-full p-2 transition hover:bg-white/15 active:scale-95"
            >
              <ChevronRight className="h-5 w-5" />
            </Link>
          )}

          {/* Speed */}
          <div className="relative">
            <button
              type="button"
              aria-label="Playback speed"
              onClick={() => setSpeedOpen((o) => !o)}
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-2 text-xs font-extrabold tabular-nums transition hover:bg-white/15 active:scale-95"
            >
              <Gauge className="h-4 w-4" /> {speed}×
            </button>
            {speedOpen && (
              <div className="absolute bottom-full right-0 mb-2 w-28 overflow-hidden rounded-2xl bg-slate-900/95 p-1.5 shadow-lift ring-1 ring-white/10 backdrop-blur">
                {SPEEDS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      setSpeed(s);
                      setSpeedOpen(false);
                      if (videoRef.current) videoRef.current.playbackRate = s;
                    }}
                    className={`block w-full rounded-xl px-3 py-1.5 text-left text-sm font-bold tabular-nums transition hover:bg-white/10 ${
                      s === speed ? "bg-violet-600 text-white" : "text-white/85"
                    }`}
                  >
                    {s}×{s === 1 ? "  Normal" : ""}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            aria-label={muted ? "Unmute" : "Mute"}
            onClick={() => {
              const v = videoRef.current;
              if (v) {
                v.muted = !v.muted;
                setMuted(v.muted);
              }
            }}
            className="rounded-full p-2 transition hover:bg-white/15 active:scale-95"
          >
            {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
          </button>
          <button
            type="button"
            aria-label={fullscreen ? "Exit fullscreen" : "Fullscreen"}
            onClick={() => {
              if (document.fullscreenElement) void document.exitFullscreen();
              else void wrapRef.current?.requestFullscreen?.().catch(() => undefined);
            }}
            className="rounded-full p-2 transition hover:bg-white/15 active:scale-95"
          >
            {fullscreen ? <Minimize className="h-5 w-5" /> : <Maximize className="h-5 w-5" />}
          </button>
        </div>
      </div>
    </div>
  );
}
