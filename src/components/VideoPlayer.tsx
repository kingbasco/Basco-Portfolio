import { ArrowsInIcon, ArrowsOutIcon, CheckIcon, CircleNotchIcon, GearSixIcon, PauseIcon, PlayIcon, SpeakerHighIcon, SpeakerSlashIcon } from "@phosphor-icons/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { asset } from "../content";
import { best, canSave, lineSpeed, videoInfo, type Tier } from "../lib/video";

const PREF = "video-quality";
const savedPref = () => { try { return Number(localStorage.getItem(PREF)) || 0; } catch { return 0; } };
const mmss = (s: number) => (Number.isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}` : "0:00");

/**
 * The site's own video player. Nothing downloads until someone presses play. On Auto it picks the
 * size that suits their connection and screen, and steps down if the video keeps stopping to load.
 */
export function VideoPlayer({ src, poster, title, className = "", autoPlay = false, fit = "object-contain", onStart }: {
  src: string; poster?: string; title: string; className?: string; autoPlay?: boolean; fit?: string; onStart?: () => void;
}) {
  const tiers = videoInfo(src)?.tiers ?? [];
  const box = useRef<HTMLDivElement>(null);
  const vid = useRef<HTMLVideoElement>(null);
  const hold = useRef<HTMLCanvasElement>(null);
  const resume = useRef<{ t: number; play: boolean } | null>(null);
  const stalls = useRef<{ n: number; at: number; timer: number }>({ n: 0, at: 0, timer: 0 });
  const idle = useRef(0);

  const [want, setWant] = useState(() => { const p = savedPref(); return p && tiers.some((t) => t[0] === p) ? p : 0; }); // 0 = Auto
  const [tier, setTier] = useState<Tier | null>(null); // null until play is pressed
  const [playing, setPlaying] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [time, setTime] = useState(0);
  const [dur, setDur] = useState(0);
  const [buf, setBuf] = useState(0);
  const [muted, setMuted] = useState(false);
  const [menu, setMenu] = useState(false);
  const [full, setFull] = useState(false);
  const [show, setShow] = useState(true);

  const auto = useCallback((): Tier => {
    if (!tiers.length) return [0, src, 0];
    const r = box.current?.getBoundingClientRect();
    return best(tiers, lineSpeed(), r ? Math.min(r.width, r.height) * Math.min(window.devicePixelRatio || 1, 2) : 720);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src]);

  const start = useCallback(() => {
    setFailed(false);
    onStart?.();
    if (!tier) {
      resume.current = { t: 0, play: true };
      setBusy(true);
      setTier(tiers.find((t) => t[0] === want) ?? auto());
    } else void vid.current?.play().catch(() => setPlaying(false));
  }, [tier, want, auto, tiers, onStart]);

  useEffect(() => { if (autoPlay) start(); /* once */ // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Change size without losing the place: the last frame stays on screen until the new file is ready. */
  const swap = useCallback((next: Tier) => {
    const v = vid.current;
    if (!v || !tier || next[1] === tier[1]) return;
    resume.current = { t: v.currentTime, play: !v.paused || busy };
    const c = hold.current;
    if (c && v.videoWidth) {
      c.width = v.videoWidth; c.height = v.videoHeight;
      try { c.getContext("2d")!.drawImage(v, 0, 0); c.style.opacity = "1"; } catch { /* no still, just a short blank */ }
    }
    setBusy(true);
    setTier(next);
  }, [tier, busy]);

  const choose = (q: number) => {
    setWant(q);
    setMenu(false);
    stalls.current.n = 0;
    try { if (q) localStorage.setItem(PREF, String(q)); else localStorage.removeItem(PREF); } catch { /* private mode */ }
    if (tier) swap(q ? tiers.find((t) => t[0] === q)! : auto());
  };

  const stalled = () => {
    setBusy(true);
    const s = stalls.current;
    if (want || !tier || vid.current?.seeking) return;
    window.clearTimeout(s.timer);
    // Waiting this long means the file is too heavy for the line, so drop one size.
    s.timer = window.setTimeout(() => {
      const i = tiers.findIndex((t) => t[1] === tier[1]);
      if (i >= 0 && i < tiers.length - 1) swap(tiers[i + 1]);
    }, s.n++ ? 700 : 2500);
  };
  const flowing = () => { window.clearTimeout(stalls.current.timer); setBusy(false); };
  useEffect(() => () => { window.clearTimeout(stalls.current.timer); window.clearTimeout(idle.current); }, []);

  useEffect(() => {
    const on = () => setFull(document.fullscreenElement === box.current);
    document.addEventListener("fullscreenchange", on);
    return () => document.removeEventListener("fullscreenchange", on);
  }, []);
  // On Auto, a bigger picture deserves a sharper file.
  useEffect(() => {
    if (!full || want || !tier) return;
    const id = window.setTimeout(() => { const next = auto(); if (next[0] > tier[0]) swap(next); }, 250);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [full]);
  const fullscreen = () => {
    const el = box.current, v = vid.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (document.fullscreenElement) void document.exitFullscreen();
    else if (el?.requestFullscreen) void el.requestFullscreen().catch(() => {});
    else v?.webkitEnterFullscreen?.(); // iPhone
  };

  const wake = () => {
    setShow(true);
    window.clearTimeout(idle.current);
    idle.current = window.setTimeout(() => setShow(false), 2400);
  };
  const toggle = () => { if (!tier || vid.current?.paused) start(); else vid.current?.pause(); };
  const seek = (t: number) => { if (vid.current && dur) { vid.current.currentTime = Math.max(0, Math.min(dur, t)); setTime(vid.current.currentTime); } };

  const visible = show || !playing || menu;
  const btn = "grid size-9 shrink-0 place-items-center text-white transition-colors hover:bg-purple hover:text-purple-ink focus-visible:bg-purple focus-visible:text-purple-ink";
  const label = tier ? (want ? `${want}p` : tier[0] ? `Auto ${tier[0]}p` : "Auto") : want ? `${want}p` : "Auto";

  return (
    <div
      ref={box}
      data-player
      role="group"
      aria-label={`Video: ${title}`}
      className={`group/player @container relative overflow-hidden bg-black text-white ${full ? "!aspect-auto size-full" : ""} ${className}`}
      onPointerMove={wake}
      onPointerLeave={(e) => { if (e.pointerType === "mouse") setShow(false); }}
      onKeyDown={(e) => {
        if ((e.target as HTMLElement).closest("[role=menu]")) { if (e.key === "Escape") { e.stopPropagation(); setMenu(false); } return; }
        const k = e.key.toLowerCase();
        if (k === "arrowright") seek(time + 5); else if (k === "arrowleft") seek(time - 5); else if (k === "f") fullscreen(); else if (k === "m") setMuted((m) => !m);
        else if (k === "k" || (k === " " && !(e.target as HTMLElement).closest("button"))) toggle(); else return;
        e.preventDefault(); wake();
      }}
    >
      {tier && (
        <video
          ref={vid}
          src={asset(tier[1])}
          muted={muted}
          playsInline
          preload="auto"
          className={`absolute inset-0 size-full ${full ? "object-contain" : fit}`}
          onLoadedMetadata={(e) => {
            const v = e.currentTarget, r = resume.current;
            setDur(v.duration);
            if (r?.t) v.currentTime = r.t;
            if (r?.play) void v.play().catch(() => { setPlaying(false); setBusy(false); });
          }}
          onLoadedData={() => { if (!resume.current?.play) setBusy(false); }}
          onSeeked={() => { if (hold.current) hold.current.style.opacity = "0"; }}
          onPlaying={() => { resume.current = null; if (hold.current) hold.current.style.opacity = "0"; flowing(); }}
          onPlay={() => {
            setPlaying(true); wake();
            document.querySelectorAll<HTMLVideoElement>("[data-player] video").forEach((o) => { if (o !== vid.current) o.pause(); });
          }}
          onPause={() => { if (!resume.current) setPlaying(false); }}
          onEnded={() => { setPlaying(false); setShow(true); }}
          onWaiting={stalled}
          onCanPlay={flowing}
          onTimeUpdate={(e) => { if (!resume.current) setTime(e.currentTarget.currentTime); }}
          onProgress={(e) => { const b = e.currentTarget.buffered; if (b.length) setBuf(b.end(b.length - 1)); }}
          onError={() => {
            // A smaller size that won't load falls back to the main file.
            if (tier[1] !== src) { resume.current ??= { t: time, play: true }; setTier(tiers.find((t) => t[1] === src) ?? [0, src, 0]); }
            else { setBusy(false); setPlaying(false); setFailed(true); }
          }}
        />
      )}
      <canvas ref={hold} aria-hidden="true" className={`pointer-events-none absolute inset-0 size-full opacity-0 ${full ? "object-contain" : fit}`} />
      {!tier && poster && <img src={asset(poster)} alt="" loading="lazy" decoding="async" className={`absolute inset-0 size-full ${fit}`} />}

      <button
        type="button"
        onClick={() => { if (menu) setMenu(false); else toggle(); }}
        aria-label={playing ? `Pause ${title}` : `Play ${title}`}
        className="absolute inset-0 grid size-full place-items-center"
      >
        {busy ? (
          <span className="grid size-14 place-items-center bg-black/55"><CircleNotchIcon size={26} className="animate-spin" aria-hidden="true" /></span>
        ) : !playing ? (
          <span className="grid size-14 place-items-center bg-purple text-purple-ink transition-transform duration-500 ease-out-expo group-hover/player:scale-110 @lg:size-[72px]"><PlayIcon size={24} weight="fill" aria-hidden="true" /></span>
        ) : null}
      </button>
      {failed && <p role="alert" className="pointer-events-none absolute inset-x-3 top-3 bg-black/75 p-3 text-[13px]">This video didn’t load. Check your connection and press play again.</p>}

      {tier && (
        <div className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-2 pb-1.5 pt-10 transition-opacity duration-300 ${visible ? "opacity-100" : "pointer-events-none opacity-0 focus-within:pointer-events-auto focus-within:opacity-100"}`}>
          <div className="relative mx-1.5 h-4">
            <span className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 bg-white/25" />
            <span className="absolute left-0 top-1/2 h-1 -translate-y-1/2 bg-white/40" style={{ width: `${dur ? Math.min(100, (buf / dur) * 100) : 0}%` }} />
            <span className="absolute left-0 top-1/2 h-1 -translate-y-1/2 bg-purple" style={{ width: `${dur ? (time / dur) * 100 : 0}%` }} />
            <span className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 bg-white" style={{ left: `${dur ? (time / dur) * 100 : 0}%` }} />
            <input
              type="range" min={0} max={dur || 0} step={0.1} value={time}
              onChange={(e) => seek(Number(e.target.value))}
              aria-label="Seek" aria-valuetext={`${mmss(time)} of ${mmss(dur)}`}
              className="absolute inset-0 size-full cursor-pointer opacity-0"
            />
          </div>
          <div className="flex items-center">
            <button type="button" onClick={toggle} aria-label={playing ? "Pause" : "Play"} className={btn}>{playing ? <PauseIcon size={18} weight="fill" /> : <PlayIcon size={18} weight="fill" />}</button>
            <button type="button" onClick={() => setMuted((m) => !m)} aria-label={muted ? "Turn sound on" : "Turn sound off"} aria-pressed={muted} className={btn}>{muted ? <SpeakerSlashIcon size={18} /> : <SpeakerHighIcon size={18} />}</button>
            <span className="ml-1 hidden font-mono text-[12px] tabular-nums @xs:inline">{mmss(time)} / {mmss(dur)}</span>
            <span className="ml-auto flex items-center">
              {tiers.length > 1 && (
                <button type="button" onClick={() => setMenu((m) => !m)} aria-haspopup="menu" aria-expanded={menu} aria-label={`Video quality: ${label}`} className={`${btn} !flex !w-auto items-center gap-1.5 px-2`}>
                  <GearSixIcon size={18} aria-hidden="true" /><span className="hidden whitespace-nowrap font-mono text-[12px] @xs:inline">{label}</span>
                </button>
              )}
              <button type="button" onClick={fullscreen} aria-label={full ? "Leave full screen" : "Full screen"} className={btn}>{full ? <ArrowsInIcon size={18} /> : <ArrowsOutIcon size={18} />}</button>
            </span>
          </div>
        </div>
      )}
      {menu && (
        <div role="menu" aria-label="Video quality" className="absolute inset-x-0 bottom-12 z-10 max-h-[calc(100%-56px)] overflow-y-auto @[220px]:inset-x-auto @[220px]:right-2 @[220px]:min-w-[168px] bg-[#141019] py-1 shadow-[0_12px_40px_rgb(0_0_0/0.5)]">
          {[0, ...tiers.map((t) => t[0])].map((q) => (
            <button key={q} type="button" role="menuitemradio" aria-checked={want === q} autoFocus={want === q} onClick={() => choose(q)} className="flex min-h-10 w-full items-center justify-between gap-4 px-3 text-left font-mono text-[13px] hover:bg-purple hover:text-purple-ink focus-visible:bg-purple focus-visible:text-purple-ink focus-visible:outline-none">
              <span>{q ? `${q}p` : "Auto"}{q === tiers[tiers.length - 1][0] && <span className="ml-2 opacity-60">data saver</span>}</span>
              {want === q && <CheckIcon size={14} aria-hidden="true" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** A short silent loop. It only exists while it is on screen, and slow or data-saving connections keep the still picture. */
export function LoopClip({ src, on }: { src: string; on: boolean }) {
  // a video too new to have its short loop yet plays its own file, muted
  const loop = videoInfo(src)?.loop ?? src;
  const [seen, setSeen] = useState(false);
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (!on) return setSeen(false);
    const v = ref.current;
    if (!v) return;
    // iPhones only autoplay a video that carries the muted attribute itself, which React leaves off.
    v.muted = true;
    v.setAttribute("muted", "");
    const go = () => { if (v.paused) void v.play().catch(() => {}); };
    go();
    // If the browser still refuses (battery saver, tab in the background), try again at the next chance.
    v.addEventListener("canplay", go);
    document.addEventListener("visibilitychange", go);
    window.addEventListener("touchend", go, { passive: true });
    return () => {
      v.removeEventListener("canplay", go);
      document.removeEventListener("visibilitychange", go);
      window.removeEventListener("touchend", go);
    };
  }, [on]);
  if (!loop || !on || canSave()) return null;
  return (
    <video
      ref={ref}
      muted loop autoPlay playsInline disablePictureInPicture preload="auto" aria-hidden="true" tabIndex={-1}
      onPlaying={() => setSeen(true)}
      src={asset(loop)}
      className={`absolute inset-0 size-full object-cover transition-opacity duration-500 ${seen ? "opacity-100" : "opacity-0"}`}
    />
  );
}
