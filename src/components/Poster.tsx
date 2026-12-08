import type { CSSProperties } from "react";
import type { Palette, Shape } from "../types";

const asset = (p: string) => `${import.meta.env.BASE_URL}${p}`;

/** One simple geometric mark per project, in the project's own accent colour. */
function Mark({ shape, palette }: { shape: Shape; palette: Palette }) {
  const a = palette.accent;
  const base: CSSProperties = { position: "absolute" };
  switch (shape) {
    case "circle":
      return <span style={{ ...base, right: "-8%", top: "-14%", width: "62%", aspectRatio: "1", borderRadius: "50%", background: a }} />;
    case "half":
      return <span style={{ ...base, right: "6%", top: 0, width: "46%", aspectRatio: "2 / 1", borderRadius: "0 0 999px 999px", background: a }} />;
    case "ring":
      return <span style={{ ...base, right: "-10%", top: "-20%", width: "64%", aspectRatio: "1", borderRadius: "50%", border: `clamp(14px, 3.4vw, 46px) solid ${a}` }} />;
    case "stripes":
      return (
        <span style={{ ...base, right: "6%", top: "10%", width: "36%", height: "46%", display: "grid", gap: "10%" }}>
          {[0, 1, 2].map((i) => <i key={i} style={{ background: i === 1 ? a : palette.ink, opacity: i === 1 ? 1 : 0.18, borderRadius: 4 }} />)}
        </span>
      );
    case "stack":
      return (
        <span style={{ ...base, right: "8%", top: "10%", width: "40%", height: "52%" }}>
          {[0, 1, 2].map((i) => (
            <i key={i} style={{ position: "absolute", inset: 0, borderRadius: 18, transform: `translate(${-i * 14}%, ${i * 10}%) rotate(${-i * 5}deg)`, background: i === 0 ? a : i === 1 ? palette.ink : "#EEDFC9", opacity: i === 1 ? 0.9 : 1 }} />
          ))}
        </span>
      );
    case "bars":
      return (
        <span style={{ ...base, right: "6%", top: "10%", width: "42%", height: "50%", display: "flex", alignItems: "flex-end", gap: "7%" }}>
          {[38, 62, 48, 86, 70, 100].map((h, i) => <i key={i} style={{ flex: 1, height: `${h}%`, borderRadius: 6, background: i % 2 ? a : palette.ink, opacity: i % 2 ? 1 : 0.2 }} />)}
        </span>
      );
    case "split":
      return (
        <span style={{ ...base, right: "6%", top: "10%", width: "30%", height: "56%", display: "grid", gridTemplateRows: "repeat(4, 1fr)", gap: 8 }}>
          {[0, 1, 2, 3].map((i) => <i key={i} style={{ borderRadius: 10, background: i === 2 ? a : palette.ink, opacity: i === 2 ? 1 : 0.14 }} />)}
        </span>
      );
    case "dots":
      return (
        <span style={{ ...base, right: "6%", top: "8%", width: "40%", aspectRatio: "1", backgroundImage: `radial-gradient(${a} 32%, transparent 34%)`, backgroundSize: "18% 18%" }} />
      );
  }
}

interface Props {
  title: string;
  kind?: string;
  palette: Palette;
  shape: Shape;
  cover?: string;
  /** hero = big spotlight banner, card = grid, peek = small cursor preview */
  size?: "card" | "hero" | "peek";
}

export function Poster({ title, kind, palette, shape, cover, size = "card" }: Props) {
  if (cover) {
    return <img src={asset(cover)} alt={`${title} cover`} className="size-full object-cover" loading="lazy" />;
  }
  const titleSize =
    size === "hero" ? "clamp(44px, 9vw, 150px)" : size === "peek" ? "34px" : "clamp(30px, 4.6vw, 72px)";
  return (
    <div className="relative size-full overflow-hidden" style={{ background: palette.bg, color: palette.ink }} aria-hidden="true">
      <Mark shape={shape} palette={palette} />
      <div className="absolute inset-x-[6%] bottom-[7%]">
        {kind && size !== "peek" && <p className="mb-2 text-sm font-medium opacity-75">{kind}</p>}
        <p className="display" style={{ fontSize: titleSize, maxWidth: "11ch" }}>{title}</p>
      </div>
    </div>
  );
}
