'use client';
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Award,
  Bookmark,
  BookmarkPlus,
  Check,
  ChevronRight,
  Clapperboard,
  Gauge,
  Loader2,
  Maximize,
  Minimize,
  Pause,
  Play,
  RectangleHorizontal,
  RotateCcw,
  RotateCw,
  SkipBack,
  SkipForward,
  Trophy,
  Volume1,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { getToken, getUser } from '@/lib/api';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];
const AUTOPLAY_KEY = 'ol_autoplay_next';
const COUNTDOWN_SECONDS = 5;

export type StreamInfo = {
  available: boolean;
  url: string | null;
  expires_at?: string | null;
};

export type NextEpisode = {
  id: string;
  title: string;
  chapter_title?: string | null;
  episode_number?: number | null;
};

export type PlayerBookmark = {
  id: string;
  episode_id?: string;
  position_seconds: number;
  label: string;
  created_at?: string;
};

export type PlayerEpisode = {
  id: string;
  title: string;
  subtitle?: string | null;
  course_id?: string;
  stream?: StreamInfo | null;
  next_episode?: NextEpisode | null;
  prev_episode_id?: string | null;
  resume_seconds?: number;
};

export type SaveResult = {
  progress_seconds: number;
  duration_seconds: number;
  percent: number;
  is_completed: boolean;
  auto_completed: boolean;
  certificate?: { certificate_id: string } | null;
};

export type VideoPlayerHandle = {
  seekTo: (seconds: number) => void;
  getCurrentTime: () => number;
  openBookmark: () => void;
  pause: () => void;
};

export function fmtClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  const mm = h > 0 ? String(m).padStart(2, '0') : String(m);
  return `${h > 0 ? `${h}:` : ''}${mm}:${String(r).padStart(2, '0')}`;
}

const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));

type PlayerProps = {
  ep: PlayerEpisode;
  bookmarks: PlayerBookmark[];
  canBookmark?: boolean;
  theatre?: boolean;
  onToggleTheatre?: () => void;
  certificateId?: string;
  onSaved?: (r: SaveResult) => void;
  onTimeUpdate?: (seconds: number) => void;
  onAddBookmark?: (positionSeconds: number, label: string) => Promise<void>;
  /** Re-fetch the episode for a fresh signed stream URL (expiry / 403). */
  onRefreshStream?: () => Promise<string | null>;
};

/**
 * Industrial lesson player. The ONLY video source is the signed stream URL
 * from the episode payload (`stream.url`) - there is no external/embed
 * fallback, no download affordance, and the context menu / picture-in-picture
 * are disabled. Custom control bar (seek + buffered + bookmark markers,
 * speed, volume, theatre, fullscreen, autoplay-next toggle), keyboard
 * shortcuts, double-tap ±10s, YouTube-style up-next countdown, in-player
 * named bookmarks, and resume-from-where-you-stopped with position saved
 * while playing, on pause/seek, and when the tab closes.
 */
const VideoPlayer = forwardRef<VideoPlayerHandle, PlayerProps>(
  function VideoPlayer(
    {
      ep,
      bookmarks,
      canBookmark = true,
      theatre = false,
      onToggleTheatre,
      certificateId = '',
      onSaved,
      onTimeUpdate,
      onAddBookmark,
      onRefreshStream,
    },
    ref,
  ) {
    const router = useRouter();
    const videoRef = useRef<HTMLVideoElement | null>(null);
    const wrapRef = useRef<HTMLDivElement | null>(null);
    const seekRef = useRef<HTMLDivElement | null>(null);
    const lastSavedRef = useRef(-1);
    const resumeAppliedRef = useRef(false);
    const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const clickTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const pendingSeekRef = useRef<number | null>(null);
    const autoRetryRef = useRef(0);
    const navigatedRef = useRef(false);
    const wasPlayingBeforeBookmarkRef = useRef(false);

    const [srcOverride, setSrcOverride] = useState<string | null>(null);
    const [playing, setPlaying] = useState(false);
    const [hasStarted, setHasStarted] = useState(false);
    const [waiting, setWaiting] = useState(true);
    const [ended, setEnded] = useState(false);
    const [upNextDismissed, setUpNextDismissed] = useState(false);
    const [countdown, setCountdown] = useState(COUNTDOWN_SECONDS);
    const [current, setCurrent] = useState(0);
    const [duration, setDuration] = useState(0);
    const [buffered, setBuffered] = useState(0);
    const [speed, setSpeed] = useState(1);
    const [speedOpen, setSpeedOpen] = useState(false);
    const [volume, setVolume] = useState(1);
    const [muted, setMuted] = useState(false);
    const [fullscreen, setFullscreen] = useState(false);
    const [controlsVisible, setControlsVisible] = useState(true);
    const [resumeChip, setResumeChip] = useState<number | null>(null);
    const [streamError, setStreamError] = useState(false);
    const [retrying, setRetrying] = useState(false);
    const [autoplayNext, setAutoplayNext] = useState(true);
    const [bookmarkOpen, setBookmarkOpen] = useState(false);
    const [bookmarkAt, setBookmarkAt] = useState(0);
    const [bookmarkLabel, setBookmarkLabel] = useState('');
    const [bookmarkSaving, setBookmarkSaving] = useState(false);
    const [hoverRatio, setHoverRatio] = useState<number | null>(null);
    const [scrubbing, setScrubbing] = useState(false);
    const [watermarkSlot, setWatermarkSlot] = useState(0);
    const [viewerLabel, setViewerLabel] = useState('');
    const [flash, setFlash] = useState<{
      kind: 'play' | 'pause';
      key: number;
    } | null>(null);
    const [ripple, setRipple] = useState<{
      side: 'left' | 'right';
      key: number;
    } | null>(null);

    const stream = ep.stream ?? null;
    const streamUrl = srcOverride ?? stream?.url ?? null;
    const available = Boolean(stream?.available && streamUrl);
    const resumeAt = ep.resume_seconds ?? 0;
    const next = ep.next_episode ?? null;

    /* ---------- persisted autoplay preference ---------- */
    useEffect(() => {
      const u = getUser();
      if (u?.email) setViewerLabel(u.email);
      const t = window.setInterval(
        () => setWatermarkSlot((s) => (s + 1) % 4),
        25_000,
      );
      return () => window.clearInterval(t);
    }, []);
    useEffect(() => {
      try {
        const v = localStorage.getItem(AUTOPLAY_KEY);
        if (v !== null) setAutoplayNext(v === '1');
      } catch {
        /* private mode */
      }
    }, []);
    const toggleAutoplay = useCallback(() => {
      setAutoplayNext((prev) => {
        try {
          localStorage.setItem(AUTOPLAY_KEY, prev ? '0' : '1');
        } catch {
          /* ignore */
        }
        return !prev;
      });
    }, []);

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
          method: 'POST',
          keepalive: true,
          headers: {
            'Content-Type': 'application/json',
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
      [ep.id, onSaved],
    );

    useEffect(() => {
      if (!playing) return;
      const t = setInterval(() => save(), 5000);
      return () => clearInterval(t);
    }, [playing, save]);

    useEffect(() => {
      const onHide = () => save(true);
      const onVis = () => {
        if (document.visibilityState === 'hidden') save(true);
      };
      window.addEventListener('pagehide', onHide);
      document.addEventListener('visibilitychange', onVis);
      return () => {
        window.removeEventListener('pagehide', onHide);
        document.removeEventListener('visibilitychange', onVis);
        save(true);
      };
    }, [save]);

    useEffect(() => {
      if (resumeChip === null) return;
      const t = setTimeout(() => setResumeChip(null), 6000);
      return () => clearTimeout(t);
    }, [resumeChip]);

    useEffect(() => {
      const onFs = () => setFullscreen(Boolean(document.fullscreenElement));
      document.addEventListener('fullscreenchange', onFs);
      return () => document.removeEventListener('fullscreenchange', onFs);
    }, []);

    /* ---------- transport ---------- */
    const togglePlay = useCallback((flashIt = false) => {
      const v = videoRef.current;
      if (!v) return;
      if (v.paused || v.ended) {
        if (v.ended) {
          v.currentTime = 0;
          setEnded(false);
          setUpNextDismissed(false);
        }
        void v.play().catch(() => undefined);
        if (flashIt) setFlash({ kind: 'play', key: Date.now() });
      } else {
        v.pause();
        if (flashIt) setFlash({ kind: 'pause', key: Date.now() });
      }
    }, []);

    const seekTo = useCallback((seconds: number) => {
      const v = videoRef.current;
      if (!v) return;
      const target = clamp(seconds, 0, v.duration || seconds);
      v.currentTime = target;
      setCurrent(target);
      if (target < (v.duration || Infinity) - 0.5) {
        setEnded(false);
        setUpNextDismissed(false);
      }
    }, []);

    const seekBy = useCallback(
      (delta: number) => {
        const v = videoRef.current;
        if (!v) return;
        seekTo(v.currentTime + delta);
        setRipple({ side: delta < 0 ? 'left' : 'right', key: Date.now() });
      },
      [seekTo],
    );

    const toggleFullscreen = useCallback(() => {
      if (document.fullscreenElement)
        void document.exitFullscreen().catch(() => undefined);
      else void wrapRef.current?.requestFullscreen?.().catch(() => undefined);
    }, []);

    const pokeControls = useCallback(() => {
      setControlsVisible(true);
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
      hideTimerRef.current = setTimeout(() => setControlsVisible(false), 2800);
    }, []);

    /* ---------- bookmarks ---------- */
    const openBookmark = useCallback(() => {
      if (!canBookmark) return;
      const v = videoRef.current;
      const at = Math.floor(v?.currentTime ?? current);
      wasPlayingBeforeBookmarkRef.current = Boolean(v && !v.paused && !v.ended);
      v?.pause();
      setBookmarkAt(at);
      setBookmarkLabel(`Bookmark at ${fmtClock(at)}`);
      setSpeedOpen(false);
      setBookmarkOpen(true);
      setControlsVisible(true);
    }, [canBookmark, current]);

    const closeBookmark = useCallback((resume: boolean) => {
      setBookmarkOpen(false);
      if (resume && wasPlayingBeforeBookmarkRef.current) {
        void videoRef.current?.play().catch(() => undefined);
      }
      wasPlayingBeforeBookmarkRef.current = false;
    }, []);

    async function saveBookmark() {
      if (!onAddBookmark || bookmarkSaving) return;
      setBookmarkSaving(true);
      try {
        await onAddBookmark(
          bookmarkAt,
          bookmarkLabel.trim() || `Bookmark at ${fmtClock(bookmarkAt)}`,
        );
        closeBookmark(true);
      } catch {
        /* page surfaces the error toast; keep the popover open to retry */
      } finally {
        setBookmarkSaving(false);
      }
    }

    useImperativeHandle(
      ref,
      () => ({
        seekTo: (s) => {
          seekTo(s);
          void videoRef.current?.play().catch(() => undefined);
        },
        getCurrentTime: () => videoRef.current?.currentTime ?? current,
        openBookmark,
        pause: () => videoRef.current?.pause(),
      }),
      [seekTo, current, openBookmark],
    );

    /* ---------- keyboard shortcuts ---------- */
    useEffect(() => {
      if (!available) return;
      const onKey = (e: KeyboardEvent) => {
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        const t = e.target as HTMLElement | null;
        if (
          t &&
          (t.tagName === 'INPUT' ||
            t.tagName === 'TEXTAREA' ||
            t.tagName === 'SELECT' ||
            t.isContentEditable)
        )
          return;
        const key = e.key.toLowerCase();
        if (bookmarkOpen) {
          if (key === 'escape') closeBookmark(true);
          return;
        }
        if ((key === ' ' || key === 'enter') && t?.tagName === 'BUTTON') return;
        switch (key) {
          case ' ':
          case 'k':
            e.preventDefault();
            togglePlay(true);
            pokeControls();
            break;
          case 'arrowleft':
          case 'j':
            e.preventDefault();
            seekBy(-10);
            pokeControls();
            break;
          case 'arrowright':
          case 'l':
            e.preventDefault();
            seekBy(10);
            pokeControls();
            break;
          case 'arrowup': {
            e.preventDefault();
            const v = videoRef.current;
            if (!v) break;
            const nv = clamp(v.volume + 0.1, 0, 1);
            v.volume = nv;
            v.muted = false;
            setVolume(nv);
            setMuted(false);
            pokeControls();
            break;
          }
          case 'arrowdown': {
            e.preventDefault();
            const v = videoRef.current;
            if (!v) break;
            const nv = clamp(v.volume - 0.1, 0, 1);
            v.volume = nv;
            setVolume(nv);
            setMuted(nv === 0);
            pokeControls();
            break;
          }
          case 'f':
            toggleFullscreen();
            break;
          case 'm': {
            const v = videoRef.current;
            if (!v) break;
            v.muted = !v.muted;
            setMuted(v.muted);
            pokeControls();
            break;
          }
          case 'b':
            openBookmark();
            break;
          default:
            if (/^[0-9]$/.test(key) && duration > 0) {
              seekTo((Number(key) / 10) * duration);
              pokeControls();
            }
        }
      };
      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
    }, [
      available,
      bookmarkOpen,
      closeBookmark,
      togglePlay,
      seekBy,
      seekTo,
      toggleFullscreen,
      openBookmark,
      pokeControls,
      duration,
    ]);

    /* ---------- up-next countdown ---------- */
    useEffect(() => {
      if (!ended || !next || !autoplayNext || upNextDismissed) return;
      setCountdown(COUNTDOWN_SECONDS);
      const started = Date.now();
      const t = setInterval(() => {
        const left = COUNTDOWN_SECONDS - (Date.now() - started) / 1000;
        setCountdown(Math.max(0, left));
        if (left <= 0) {
          clearInterval(t);
          if (!navigatedRef.current) {
            navigatedRef.current = true;
            router.push(`/watch/${next.id}`);
          }
        }
      }, 50);
      return () => clearInterval(t);
    }, [ended, next, autoplayNext, upNextDismissed, router]);

    /* ---------- stream error / fresh signed URL ---------- */
    const refreshAndResume = useCallback(async (): Promise<boolean> => {
      if (!onRefreshStream) return false;
      const v = videoRef.current;
      pendingSeekRef.current = v ? v.currentTime : null;
      try {
        const url = await onRefreshStream();
        if (!url) return false;
        setSrcOverride(url);
        return true;
      } catch {
        return false;
      }
    }, [onRefreshStream]);

    function onVideoError() {
      if (autoRetryRef.current < 1 && onRefreshStream) {
        autoRetryRef.current += 1;
        setRetrying(true);
        void refreshAndResume().then((ok) => {
          setRetrying(false);
          if (!ok) {
            setStreamError(true);
            setWaiting(false);
          }
        });
      } else {
        setStreamError(true);
        setWaiting(false);
      }
    }

    async function manualRetry() {
      setRetrying(true);
      setStreamError(false);
      autoRetryRef.current = 0;
      const ok = await refreshAndResume();
      setRetrying(false);
      if (!ok) {
        // No fresh URL available - reload the current source as a last resort.
        const v = videoRef.current;
        if (v) {
          pendingSeekRef.current = v.currentTime;
          v.load();
        } else setStreamError(true);
      }
    }

    function onLoadedMetadata() {
      const v = videoRef.current;
      if (!v) return;
      setDuration(v.duration || 0);
      v.playbackRate = speed;
      v.volume = volume;
      if (pendingSeekRef.current !== null) {
        const at = pendingSeekRef.current;
        pendingSeekRef.current = null;
        if (at > 0 && at < (v.duration || 0)) {
          v.currentTime = at;
          setCurrent(at);
        }
        setStreamError(false);
        void v.play().catch(() => undefined);
        return;
      }
      if (!resumeAppliedRef.current) {
        resumeAppliedRef.current = true;
        if (resumeAt >= 5 && resumeAt < (v.duration || 0) - 2) {
          v.currentTime = resumeAt;
          setCurrent(resumeAt);
          setResumeChip(resumeAt);
          lastSavedRef.current = resumeAt;
        }
        void v.play().catch(() => undefined);
      }
    }

    function startOver() {
      const v = videoRef.current;
      if (!v) return;
      v.currentTime = 0;
      setCurrent(0);
      setResumeChip(null);
      lastSavedRef.current = -1;
      save(true);
      void v.play().catch(() => undefined);
    }

    function updateBuffered() {
      const v = videoRef.current;
      if (!v || !v.buffered.length) return;
      try {
        setBuffered(v.buffered.end(v.buffered.length - 1));
      } catch {
        /* ignore */
      }
    }

    /* ---------- seek bar pointer handling ---------- */
    function ratioFromEvent(e: React.PointerEvent): number {
      const el = seekRef.current;
      if (!el) return 0;
      const r = el.getBoundingClientRect();
      return clamp((e.clientX - r.left) / Math.max(1, r.width), 0, 1);
    }
    function onSeekPointerDown(e: React.PointerEvent) {
      if (duration <= 0) return;
      e.preventDefault();
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      setScrubbing(true);
      setHoverRatio(ratioFromEvent(e));
      setCurrent(ratioFromEvent(e) * duration);
    }
    function onSeekPointerMove(e: React.PointerEvent) {
      const ratio = ratioFromEvent(e);
      setHoverRatio(ratio);
      if (scrubbing && duration > 0) setCurrent(ratio * duration);
    }
    function onSeekPointerUp(e: React.PointerEvent) {
      if (!scrubbing) return;
      setScrubbing(false);
      if (duration > 0) {
        seekTo(ratioFromEvent(e) * duration);
        save(true);
      }
    }

    /* ---------- click / double-click on the video surface ---------- */
    function onSurfaceClick(e: React.MouseEvent) {
      if (clickTimerRef.current) return; // second click of a double-click
      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
      const x = (e.clientX - rect.left) / Math.max(1, rect.width);
      clickTimerRef.current = setTimeout(() => {
        clickTimerRef.current = null;
        void x;
        togglePlay(true);
      }, 260);
    }
    function onSurfaceDoubleClick(e: React.MouseEvent) {
      if (clickTimerRef.current) {
        clearTimeout(clickTimerRef.current);
        clickTimerRef.current = null;
      }
      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
      const x = (e.clientX - rect.left) / Math.max(1, rect.width);
      if (x < 0.4) seekBy(-10);
      else if (x > 0.6) seekBy(10);
      else toggleFullscreen();
      pokeControls();
    }

    /* ---------- unavailable: clean dark cinema panel, nothing external ---------- */
    if (!available) {
      return (
        <div
          data-testid="video-unavailable"
          className="relative overflow-hidden bg-[#0c081c]"
          onContextMenu={(e) => e.preventDefault()}>
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(640px 320px at 78% 12%, rgba(167,139,250,0.28), transparent 62%), radial-gradient(520px 300px at 18% 92%, rgba(79,70,229,0.28), transparent 65%)',
            }}
          />
          <div className="relative flex aspect-video w-full flex-col items-center justify-center px-6 py-10 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-300/25 bg-white/10 text-violet-100 shadow-2xl backdrop-blur-md">
              <Clapperboard className="h-7 w-7" />
            </span>
            <p className="mt-5 font-display text-xl font-extrabold tracking-tight text-white">
              Video is being prepared
            </p>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-violet-100/70">
              Please check back shortly — if this keeps happening, contact your
              instructor. Your notes and bookmarks for this lesson are still
              available below.
            </p>
            <span className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-bold text-violet-100 backdrop-blur">
              <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-fuchsia-300" />
              Preparing your lesson
            </span>
          </div>
        </div>
      );
    }

    const pct = duration > 0 ? clamp((current / duration) * 100, 0, 100) : 0;
    const bufferedPct =
      duration > 0 ? clamp((buffered / duration) * 100, 0, 100) : 0;
    const showChrome =
      controlsVisible || !playing || bookmarkOpen || speedOpen || scrubbing;
    const ringR = 26;
    const ringC = 2 * Math.PI * ringR;

    const ctrlBtn =
      'rounded-full p-2 text-white transition hover:bg-white/15 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70';

    return (
      <div
        ref={wrapRef}
        data-testid="video-player"
        className={`group relative select-none overflow-hidden bg-slate-950 shadow-pop ring-4 ring-white ${
          fullscreen ? 'rounded-none' : 'rounded-2xl'
        } ${showChrome ? '' : 'cursor-none'}`}
        onMouseMove={pokeControls}
        onTouchStart={pokeControls}
        onContextMenu={(e) => e.preventDefault()}>
        <video
          ref={videoRef}
          src={streamUrl ? `${API}${streamUrl}` : undefined}
          className={`w-full bg-slate-950 ${fullscreen ? 'h-full' : 'aspect-video'}`}
          playsInline
          preload="metadata"
          controlsList="nodownload noremoteplayback"
          disablePictureInPicture
          disableRemotePlayback
          draggable={false}
          onClick={onSurfaceClick}
          onDoubleClick={onSurfaceDoubleClick}
          onContextMenu={(e) => e.preventDefault()}
          onLoadedMetadata={onLoadedMetadata}
          onCanPlay={() => setWaiting(false)}
          onPlay={() => {
            setPlaying(true);
            setHasStarted(true);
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
          onProgress={updateBuffered}
          onTimeUpdate={() => {
            const v = videoRef.current;
            if (!v || scrubbing) return;
            setCurrent(v.currentTime);
            updateBuffered();
            onTimeUpdate?.(v.currentTime);
          }}
          onSeeked={() => save(true)}
          onEnded={() => {
            setEnded(true);
            setPlaying(false);
            setUpNextDismissed(false);
            setControlsVisible(true);
            save(true);
          }}
          onError={onVideoError}
          aria-label={ep.title}
        />

        {/* Subtle moving viewer watermark (discourages screen recording/leaks) */}
        {viewerLabel && (
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute z-10 select-none rounded bg-black/20 px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wide text-white/30 transition-all duration-700 sm:text-[11px] ${
              [
                'left-4 top-14',
                'right-4 top-14',
                'bottom-16 right-4',
                'bottom-16 left-4',
              ][watermarkSlot]
            }`}>
            {viewerLabel}
          </div>
        )}

        {/* Top title bar */}
        <div
          className={`pointer-events-none absolute inset-x-0 top-0 z-20 bg-gradient-to-b from-slate-950/80 via-slate-950/35 to-transparent px-4 pb-10 pt-3.5 transition-opacity duration-300 sm:px-5 ${
            showChrome && !ended ? 'opacity-100' : 'opacity-0'
          }`}>
          <p className="truncate font-display text-[15px] font-bold text-white drop-shadow sm:text-base">
            {ep.title}
          </p>
          {ep.subtitle && (
            <p className="mt-0.5 truncate text-xs font-semibold text-white/75">
              {ep.subtitle}
            </p>
          )}
        </div>

        {/* Resume chip */}
        <AnimatePresence>
          {resumeChip !== null && !ended && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="absolute left-3 top-14 z-30 flex max-w-[calc(100%-1.5rem)] flex-wrap items-center gap-2 rounded-full bg-slate-950/85 py-1.5 pl-4 pr-1.5 text-sm font-semibold text-white shadow-lift backdrop-blur sm:left-4">
              <span>
                Continue from{' '}
                <span className="tabular-nums text-violet-300">
                  {fmtClock(resumeChip)}
                </span>
              </span>
              <button
                type="button"
                onClick={startOver}
                className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold transition hover:bg-white/25 active:scale-[0.97]">
                Start over
              </button>
              <button
                type="button"
                aria-label="Dismiss resume message"
                onClick={() => setResumeChip(null)}
                className="rounded-full p-1 text-white/70 transition hover:text-white">
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Centre play/pause flash + ±10s ripples */}
        <AnimatePresence>
          {flash && (
            <motion.span
              key={flash.key}
              initial={{ opacity: 0.9, scale: 0.7 }}
              animate={{ opacity: 0, scale: 1.35 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              onAnimationComplete={() => setFlash(null)}
              className="pointer-events-none absolute left-1/2 top-1/2 z-10 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-slate-950/60 text-white backdrop-blur">
              {flash.kind === 'play' ? (
                <Play className="ml-1 h-7 w-7 fill-current" />
              ) : (
                <Pause className="h-7 w-7 fill-current" />
              )}
            </motion.span>
          )}
          {ripple && (
            <motion.span
              key={`r-${ripple.key}`}
              initial={{ opacity: 0.95, scale: 0.85 }}
              animate={{ opacity: 0, scale: 1.15 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.55, ease: 'easeOut' }}
              onAnimationComplete={() => setRipple(null)}
              className={`pointer-events-none absolute top-1/2 z-10 flex h-20 w-20 -translate-y-1/2 flex-col items-center justify-center rounded-full bg-slate-950/55 text-white backdrop-blur ${
                ripple.side === 'left' ? 'left-[12%]' : 'right-[12%]'
              }`}>
              {ripple.side === 'left' ? (
                <RotateCcw className="h-6 w-6" />
              ) : (
                <RotateCw className="h-6 w-6" />
              )}
              <span className="mt-0.5 text-xs font-extrabold tabular-nums">
                10s
              </span>
            </motion.span>
          )}
        </AnimatePresence>

        {/* Buffering spinner */}
        {(waiting || retrying) && !streamError && !ended && (
          <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-3">
            <Loader2 className="h-12 w-12 animate-spin text-white/90" />
            {retrying && (
              <p className="text-sm font-semibold text-white/85">
                Refreshing your video link…
              </p>
            )}
          </div>
        )}

        {/* Big play overlay (before first play / autoplay blocked) */}
        {!playing && !hasStarted && !ended && !streamError && !bookmarkOpen && (
          <button
            type="button"
            onClick={() => togglePlay()}
            aria-label={
              resumeAt >= 5
                ? `Continue from ${fmtClock(resumeAt)}`
                : 'Play lesson'
            }
            className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-slate-950/35 transition hover:bg-slate-950/45">
            <motion.span
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 20 }}
              className="bg-rainbow-gradient flex h-16 w-16 items-center justify-center rounded-full text-white shadow-glow transition hover:scale-105 sm:h-20 sm:w-20">
              <Play className="ml-1 h-8 w-8 fill-current" />
            </motion.span>
            <span className="rounded-full bg-slate-950/70 px-4 py-1.5 text-sm font-bold text-white backdrop-blur">
              {resumeAt >= 5
                ? `Continue from ${fmtClock(resumeAt)}`
                : 'Play lesson'}
            </span>
          </button>
        )}

        {/* Stream error with retry */}
        {streamError && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/70 px-4">
            <div className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-pop">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600 ring-1 ring-inset ring-rose-200">
                <AlertTriangle className="h-6 w-6" />
              </span>
              <p className="mt-3 font-display text-lg font-extrabold text-slate-900">
                Video could not be loaded
              </p>
              <p className="mt-1 text-sm leading-relaxed text-slate-500">
                Your secure video link may have expired. Retry to get a fresh
                one - your place is saved.
              </p>
              <button
                type="button"
                onClick={manualRetry}
                disabled={retrying}
                className="bg-rainbow-gradient mt-4 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-extrabold text-white shadow-glow transition hover:brightness-110 active:scale-[0.97] disabled:opacity-60">
                {retrying ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <RotateCcw className="h-4 w-4" />
                )}
                Retry
              </button>
            </div>
          </div>
        )}

        {/* ---------- Ended: up-next countdown / course complete ---------- */}
        <AnimatePresence>
          {ended && !streamError && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/65 px-4 py-6 backdrop-blur-[2px]">
              {next && !upNextDismissed ? (
                <motion.div
                  initial={{ opacity: 0, y: 16, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 240, damping: 24 }}
                  className="w-full max-w-md rounded-3xl bg-white p-5 shadow-pop sm:p-6"
                  role="dialog"
                  aria-label={`Up next: ${next.title}`}>
                  <div className="flex items-start gap-4">
                    <div className="relative h-16 w-16 shrink-0">
                      <svg viewBox="0 0 64 64" className="h-16 w-16 -rotate-90">
                        <circle
                          cx="32"
                          cy="32"
                          r={ringR}
                          fill="none"
                          stroke="#e9e4ff"
                          strokeWidth="5"
                        />
                        <circle
                          cx="32"
                          cy="32"
                          r={ringR}
                          fill="none"
                          stroke="#7c3aed"
                          strokeWidth="5"
                          strokeLinecap="round"
                          strokeDasharray={ringC}
                          strokeDashoffset={
                            autoplayNext
                              ? ringC * (1 - countdown / COUNTDOWN_SECONDS)
                              : 0
                          }
                        />
                      </svg>
                      <span className="absolute inset-0 flex items-center justify-center font-display text-xl font-extrabold tabular-nums text-brand-700">
                        {autoplayNext ? (
                          Math.ceil(countdown)
                        ) : (
                          <Play className="ml-0.5 h-6 w-6 fill-current" />
                        )}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="gradient-text text-[11px] font-extrabold uppercase tracking-[0.16em]">
                        Up next
                        {autoplayNext
                          ? ` · playing in ${Math.ceil(countdown)}s`
                          : ''}
                      </p>
                      <p className="mt-1 font-display text-lg font-extrabold leading-snug text-slate-900">
                        {next.episode_number ? `${next.episode_number}. ` : ''}
                        {next.title}
                      </p>
                      {next.chapter_title && (
                        <p className="mt-0.5 truncate text-sm font-semibold text-slate-500">
                          {next.chapter_title}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="mt-5 flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        if (!navigatedRef.current) {
                          navigatedRef.current = true;
                          router.push(`/watch/${next.id}`);
                        }
                      }}
                      className="bg-rainbow-gradient inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-extrabold text-white shadow-glow transition hover:brightness-110 active:scale-[0.97]">
                      <Play className="h-4 w-4 fill-current" /> Play now
                    </button>
                    <button
                      type="button"
                      onClick={() => setUpNextDismissed(true)}
                      className="inline-flex items-center justify-center rounded-xl bg-slate-100 px-5 py-3 text-sm font-extrabold text-slate-700 ring-1 ring-inset ring-line transition hover:bg-slate-200 active:scale-[0.97]">
                      Cancel
                    </button>
                  </div>
                </motion.div>
              ) : !next ? (
                <motion.div
                  initial={{ opacity: 0, y: 16, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 240, damping: 24 }}
                  className="w-full max-w-md rounded-3xl bg-white p-6 text-center shadow-pop"
                  role="dialog"
                  aria-label="Course complete">
                  <span className="bg-rainbow-gradient mx-auto flex h-16 w-16 items-center justify-center rounded-full text-white shadow-glow">
                    <Trophy className="h-8 w-8" />
                  </span>
                  <p className="gradient-text mt-4 text-[11px] font-extrabold uppercase tracking-[0.16em]">
                    Course complete
                  </p>
                  <p className="mt-1 font-display text-2xl font-extrabold text-slate-900">
                    Congratulations!
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
                    You have finished the final lesson.{' '}
                    {certificateId
                      ? 'Your certificate is ready.'
                      : 'Your progress has been saved.'}
                  </p>
                  <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                    {certificateId ? (
                      <Link
                        href="/certificates"
                        className="bg-rainbow-gradient inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-extrabold text-white shadow-glow transition hover:brightness-110 active:scale-[0.97]">
                        <Award className="h-4 w-4" /> View certificate
                      </Link>
                    ) : ep.course_id ? (
                      <Link
                        href={`/learn/${ep.course_id}`}
                        className="bg-rainbow-gradient inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-extrabold text-white shadow-glow transition hover:brightness-110 active:scale-[0.97]">
                        Back to course <ChevronRight className="h-4 w-4" />
                      </Link>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => {
                        seekTo(0);
                        setEnded(false);
                        void videoRef.current?.play().catch(() => undefined);
                      }}
                      className="inline-flex items-center gap-2 rounded-xl bg-slate-100 px-5 py-3 text-sm font-extrabold text-slate-700 ring-1 ring-inset ring-line transition hover:bg-slate-200 active:scale-[0.97]">
                      <RotateCcw className="h-4 w-4" /> Watch again
                    </button>
                  </div>
                </motion.div>
              ) : (
                <div className="flex flex-col items-center gap-4 text-center">
                  <p className="font-display text-xl font-extrabold text-white">
                    Lesson finished
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        seekTo(0);
                        setEnded(false);
                        setUpNextDismissed(false);
                        void videoRef.current?.play().catch(() => undefined);
                      }}
                      className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-bold text-white backdrop-blur transition hover:bg-white/25 active:scale-[0.97]">
                      <RotateCcw className="h-4 w-4" /> Watch again
                    </button>
                    <Link
                      href={`/watch/${next.id}`}
                      className="bg-rainbow-gradient inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-extrabold text-white shadow-glow transition hover:brightness-110 active:scale-[0.97]">
                      Next lesson <ChevronRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* ---------- Bookmark popover ---------- */}
        <AnimatePresence>
          {bookmarkOpen && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 320, damping: 26 }}
              className="absolute bottom-24 right-3 z-40 w-[min(330px,calc(100%-1.5rem))] rounded-2xl bg-white p-4 shadow-pop ring-1 ring-line sm:right-4"
              role="dialog"
              aria-label="Add bookmark">
              <div className="flex items-center gap-2.5">
                <span className="bg-pink-gradient flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white shadow-card">
                  <Bookmark className="h-4.5 w-4.5 fill-current" />
                </span>
                <div className="min-w-0">
                  <p className="font-display text-[15px] font-extrabold leading-tight text-slate-900">
                    Bookmark this moment
                  </p>
                  <p className="text-xs font-bold tabular-nums text-pink-600">
                    at {fmtClock(bookmarkAt)}
                  </p>
                </div>
              </div>
              <label className="mt-3.5 block">
                <span className="mb-1.5 block text-xs font-extrabold uppercase tracking-wide text-slate-500">
                  Label
                </span>
                <input
                  autoFocus
                  value={bookmarkLabel}
                  onChange={(e) => setBookmarkLabel(e.target.value)}
                  onFocus={(e) => e.target.select()}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      void saveBookmark();
                    }
                    if (e.key === 'Escape') {
                      e.preventDefault();
                      closeBookmark(true);
                    }
                  }}
                  maxLength={120}
                  placeholder={`Bookmark at ${fmtClock(bookmarkAt)}`}
                  aria-label="Bookmark label"
                  className="h-11 w-full rounded-xl border border-line bg-slate-50 px-3.5 text-sm font-semibold text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-brand-400 focus:bg-white focus:ring-4 focus:ring-brand-100"
                />
              </label>
              <div className="mt-3.5 flex gap-2.5">
                <button
                  type="button"
                  onClick={() => void saveBookmark()}
                  disabled={bookmarkSaving}
                  className="bg-rainbow-gradient inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-extrabold text-white shadow-glow transition hover:brightness-110 active:scale-[0.97] disabled:opacity-60">
                  {bookmarkSaving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Check className="h-4 w-4" strokeWidth={3} />
                  )}
                  Save bookmark
                </button>
                <button
                  type="button"
                  onClick={() => closeBookmark(true)}
                  className="inline-flex items-center justify-center rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-extrabold text-slate-700 ring-1 ring-inset ring-line transition hover:bg-slate-200 active:scale-[0.97]">
                  Cancel
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ---------- Control bar ---------- */}
        <div
          className={`absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-slate-950/92 via-slate-950/60 to-transparent px-3 pb-2 pt-12 transition-opacity duration-300 sm:px-4 ${
            showChrome && !ended
              ? 'opacity-100'
              : 'pointer-events-none opacity-0'
          }`}>
          {/* Seek bar: buffered + played + bookmark markers + hover tooltip */}
          <div
            ref={seekRef}
            data-seekbar
            role="slider"
            tabIndex={0}
            aria-label="Seek"
            aria-valuemin={0}
            aria-valuemax={Math.floor(duration)}
            aria-valuenow={Math.floor(current)}
            aria-valuetext={`${fmtClock(current)} of ${fmtClock(duration)}`}
            className="group/seek relative flex h-5 cursor-pointer touch-none items-center outline-none"
            onPointerDown={onSeekPointerDown}
            onPointerMove={onSeekPointerMove}
            onPointerUp={onSeekPointerUp}
            onPointerLeave={() => {
              if (!scrubbing) setHoverRatio(null);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Home') {
                e.preventDefault();
                seekTo(0);
              }
              if (e.key === 'End') {
                e.preventDefault();
                seekTo(duration);
              }
            }}>
            <div
              className={`relative w-full overflow-visible rounded-full bg-white/25 transition-all ${scrubbing ? 'h-2' : 'h-1.5 group-hover/seek:h-2'}`}>
              <div
                className="absolute inset-y-0 left-0 rounded-full bg-white/40"
                style={{ width: `${bufferedPct}%` }}
              />
              <div
                className="absolute inset-y-0 left-0 rounded-full"
                style={{
                  width: `${pct}%`,
                  background: 'linear-gradient(90deg,#8b5cf6,#7c3aed)',
                }}
              />
              {/* hover ghost */}
              {hoverRatio !== null && !scrubbing && (
                <div
                  className="absolute inset-y-0 left-0 rounded-full bg-white/30"
                  style={{ width: `${hoverRatio * 100}%` }}
                />
              )}
              {/* bookmark markers */}
              {duration > 0 &&
                bookmarks.map((b) => {
                  const left = clamp(
                    (b.position_seconds / duration) * 100,
                    0,
                    100,
                  );
                  return (
                    <button
                      key={b.id}
                      type="button"
                      aria-label={`Bookmark: ${b.label} at ${fmtClock(b.position_seconds)}`}
                      title={`${b.label} · ${fmtClock(b.position_seconds)}`}
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        seekTo(b.position_seconds);
                      }}
                      className="group/marker absolute top-1/2 z-10 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-pink-500 ring-2 ring-white shadow transition hover:scale-150 focus-visible:outline-none focus-visible:ring-brand-300"
                      style={{ left: `${left}%` }}>
                      <span className="pointer-events-none absolute bottom-full left-1/2 mb-8 hidden -translate-x-1/2 whitespace-nowrap rounded-lg bg-slate-950/90 px-2.5 py-1.5 text-[11px] font-bold text-white shadow-lift group-hover/marker:block">
                        {b.label} ·{' '}
                        <span className="tabular-nums text-pink-300">
                          {fmtClock(b.position_seconds)}
                        </span>
                      </span>
                    </button>
                  );
                })}
              {/* thumb */}
              <span
                className={`absolute top-1/2 z-10 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow ring-2 ring-brand-500 transition-transform ${
                  scrubbing ? 'scale-125' : 'scale-0 group-hover/seek:scale-100'
                }`}
                style={{ left: `${pct}%` }}
              />
            </div>
            {/* hover time tooltip */}
            {hoverRatio !== null && duration > 0 && (
              <span
                className="pointer-events-none absolute -top-6 z-20 -translate-x-1/2 whitespace-nowrap rounded-lg bg-slate-950/90 px-2 py-1 text-[11px] font-extrabold tabular-nums text-white shadow-lift"
                style={{ left: `${clamp(hoverRatio * 100, 4, 96)}%` }}>
                {fmtClock(hoverRatio * duration)}
              </span>
            )}
          </div>

          <div className="mt-0.5 flex items-center gap-0.5 text-white sm:gap-1">
            <button
              type="button"
              onClick={() => togglePlay()}
              aria-label={playing ? 'Pause (k)' : 'Play (k)'}
              title={playing ? 'Pause (k)' : 'Play (k)'}
              className={ctrlBtn}>
              {playing ? (
                <Pause className="h-5 w-5 fill-current" />
              ) : (
                <Play className="h-5 w-5 fill-current" />
              )}
            </button>
            {ep.prev_episode_id && (
              <Link
                href={`/watch/${ep.prev_episode_id}`}
                aria-label="Previous lesson"
                title="Previous lesson"
                className={`${ctrlBtn} hidden sm:block`}>
                <SkipBack className="h-5 w-5" />
              </Link>
            )}
            {next && (
              <Link
                href={`/watch/${next.id}`}
                aria-label="Next lesson"
                title={`Next: ${next.title}`}
                className={`${ctrlBtn} hidden sm:block`}>
                <SkipForward className="h-5 w-5" />
              </Link>
            )}
            <button
              type="button"
              onClick={() => seekBy(-10)}
              aria-label="Back 10 seconds (←)"
              title="Back 10 seconds (←)"
              className={`${ctrlBtn} hidden md:block`}>
              <RotateCcw className="h-4.5 w-4.5" />
            </button>
            <button
              type="button"
              onClick={() => seekBy(10)}
              aria-label="Forward 10 seconds (→)"
              title="Forward 10 seconds (→)"
              className={`${ctrlBtn} hidden md:block`}>
              <RotateCw className="h-4.5 w-4.5" />
            </button>

            {/* volume */}
            <div className="group/vol flex items-center">
              <button
                type="button"
                aria-label={muted || volume === 0 ? 'Unmute (m)' : 'Mute (m)'}
                title={muted || volume === 0 ? 'Unmute (m)' : 'Mute (m)'}
                onClick={() => {
                  const v = videoRef.current;
                  if (!v) return;
                  v.muted = !v.muted;
                  setMuted(v.muted);
                }}
                className={ctrlBtn}>
                {muted || volume === 0 ? (
                  <VolumeX className="h-5 w-5" />
                ) : volume < 0.5 ? (
                  <Volume1 className="h-5 w-5" />
                ) : (
                  <Volume2 className="h-5 w-5" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={muted ? 0 : volume}
                aria-label="Volume"
                onChange={(e) => {
                  const nv = Number(e.target.value);
                  const v = videoRef.current;
                  if (v) {
                    v.volume = nv;
                    v.muted = nv === 0;
                  }
                  setVolume(nv);
                  setMuted(nv === 0);
                }}
                className="hidden h-1 w-0 cursor-pointer appearance-none rounded-full bg-white/30 opacity-0 outline-none transition-all duration-200 group-hover/vol:mr-1 group-hover/vol:w-16 group-hover/vol:opacity-100 sm:block [&::-moz-range-thumb]:h-3 [&::-moz-range-thumb]:w-3 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-white [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white"
              />
            </div>

            <span className="ml-1 whitespace-nowrap text-xs font-semibold tabular-nums sm:text-[13px]">
              {fmtClock(current)}{' '}
              <span className="text-white/60">/ {fmtClock(duration)}</span>
            </span>

            <span className="flex-1" />

            {canBookmark && (
              <button
                type="button"
                onClick={openBookmark}
                aria-label="Bookmark this moment (b)"
                title="Bookmark this moment (b)"
                className={`${ctrlBtn} ${bookmarkOpen ? 'bg-pink-500/80 hover:bg-pink-500' : ''}`}>
                <BookmarkPlus className="h-5 w-5" />
              </button>
            )}

            {/* autoplay-next toggle */}
            <button
              type="button"
              role="switch"
              aria-checked={autoplayNext}
              aria-label="Autoplay next lesson"
              title={`Autoplay next lesson ${autoplayNext ? 'on' : 'off'}`}
              onClick={toggleAutoplay}
              className="flex items-center gap-2 rounded-full px-2 py-2 transition hover:bg-white/15 active:scale-95">
              <span className="hidden text-[11px] font-extrabold uppercase tracking-wide text-white/85 lg:inline">
                Autoplay
              </span>
              <span
                className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${autoplayNext ? 'bg-brand-500' : 'bg-white/30'}`}>
                <span
                  className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${autoplayNext ? 'left-[18px]' : 'left-0.5'}`}
                />
              </span>
            </button>

            {/* speed */}
            <div className="relative">
              <button
                type="button"
                aria-label="Playback speed"
                aria-expanded={speedOpen}
                title="Playback speed"
                onClick={() => {
                  setSpeedOpen((o) => !o);
                  setBookmarkOpen(false);
                }}
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-2 text-xs font-extrabold tabular-nums transition hover:bg-white/15 active:scale-95">
                <Gauge className="h-4 w-4" /> {speed}×
              </button>
              <AnimatePresence>
                {speedOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.97 }}
                    transition={{ duration: 0.16 }}
                    className="absolute bottom-full right-0 mb-2 w-32 overflow-hidden rounded-2xl bg-slate-900/95 p-1.5 shadow-lift ring-1 ring-white/10 backdrop-blur"
                    role="menu"
                    aria-label="Playback speed">
                    {SPEEDS.map((s) => (
                      <button
                        key={s}
                        type="button"
                        role="menuitemradio"
                        aria-checked={s === speed}
                        onClick={() => {
                          setSpeed(s);
                          setSpeedOpen(false);
                          if (videoRef.current)
                            videoRef.current.playbackRate = s;
                        }}
                        className={`flex w-full items-center justify-between rounded-xl px-3 py-1.5 text-left text-sm font-bold tabular-nums transition hover:bg-white/10 ${
                          s === speed
                            ? 'bg-brand-600 text-white'
                            : 'text-white/85'
                        }`}>
                        <span>
                          {s}×{s === 1 ? '  Normal' : ''}
                        </span>
                        {s === speed && (
                          <Check className="h-3.5 w-3.5" strokeWidth={3} />
                        )}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {onToggleTheatre && !fullscreen && (
              <button
                type="button"
                onClick={onToggleTheatre}
                aria-label={theatre ? 'Exit theatre mode' : 'Theatre mode'}
                aria-pressed={theatre}
                title={theatre ? 'Exit theatre mode' : 'Theatre mode'}
                className={`${ctrlBtn} hidden md:block ${theatre ? 'bg-white/20' : ''}`}>
                <RectangleHorizontal className="h-5 w-5" />
              </button>
            )}
            <button
              type="button"
              aria-label={fullscreen ? 'Exit fullscreen (f)' : 'Fullscreen (f)'}
              title={fullscreen ? 'Exit fullscreen (f)' : 'Fullscreen (f)'}
              onClick={toggleFullscreen}
              className={ctrlBtn}>
              {fullscreen ? (
                <Minimize className="h-5 w-5" />
              ) : (
                <Maximize className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>
      </div>
    );
  },
);

export default VideoPlayer;
