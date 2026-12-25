"use client";
import { useRef, ViewTransition } from "react";
import type { Product } from "@/lib/catalog.ts";

/** Pictures in public/b: `<bold>.webp` is the sharp front view, `<bold>-0..12.webp` is half a turn (-90° to 90°, front at 6). */
const turns = new Map<number, HTMLImageElement[]>();
export function loadTurn(k: number) {
  if (!turns.has(k)) turns.set(k, Array.from({ length: 13 }, (_, i) => { const m = new Image(); if (i === 6) m.fetchPriority = "high"; m.src = `/b/${k}-${i}.webp`; return m; }));
  return turns.get(k)!;
}
const ready = (m: HTMLImageElement) => m.complete && m.naturalWidth > 0;

/** Shows bottle `k` turned by `deg` (-90 to 90). At 0 the sharp still comes back. */
export function turn(flask: HTMLElement, k: number, deg: number) {
  const c = flask.querySelector("canvas")!, f = loadTurn(k), m = [f[Math.round((deg + 90) / 15)], f[6]].find(ready);
  if (!m) return;
  const g = c.getContext("2d")!;
  g.clearRect(0, 0, c.width, c.height); g.drawImage(m, 0, 0, c.width, c.height);
  flask.dataset.turning = "";
}
/** Turns the bottle to both sides and back, once. */
export function lookAround(flask: HTMLElement, k: number) {
  if (flask.dataset.busy) return;
  flask.dataset.busy = "1";
  Promise.all(loadTurn(k).map((m) => m.decode().catch(() => {}))).then(() => {
    const t0 = performance.now();
    const step = (now: number) => {
      const x = Math.min(1, (now - t0) / 2600);
      if (x < 1 && flask.isConnected) { turn(flask, k, 90 * Math.sin(2 * Math.PI * x * x * (3 - 2 * x))); requestAnimationFrame(step); } else { delete flask.dataset.busy; rest(flask); }
    };
    requestAnimationFrame(step);
  });
}
export const rest = (flask: HTMLElement) => flask.querySelector("img")!.decode().catch(() => {}).then(() => { delete flask.dataset.turning; });

/** The gold disc with a bottle in front. Fills a parent that has container-type:size and the variables of boldVars(). */
export function Flask({ p, sharp, spin, fly, alt = "" }: { p: Product; sharp?: boolean; spin?: boolean; fly?: boolean; alt?: string }) {
  const el = useRef<HTMLDivElement>(null), from = useRef<number | null>(null), raf = useRef(0);
  // Only a mouse drags the bottle. A finger on it scrolls the page, always; the button on the product page turns it instead.
  const drag = spin && {
    onPointerEnter: (e: React.PointerEvent) => { if (e.pointerType === "mouse") loadTurn(p.bold); },
    onPointerDown: (e: React.PointerEvent) => { if (e.pointerType !== "mouse") return; cancelAnimationFrame(raf.current); from.current = e.clientX; e.currentTarget.setPointerCapture(e.pointerId); },
    onPointerMove: (e: React.PointerEvent) => { if (from.current !== null) turn(el.current!, p.bold, Math.max(-90, Math.min(90, (e.clientX - from.current) * 0.9))); },
    onPointerUp: back, onPointerCancel: back,
  };
  function back(e: React.PointerEvent) {
    if (from.current === null) return;
    let deg = Math.max(-90, Math.min(90, (e.clientX - from.current) * 0.9)); from.current = null;
    const step = () => { deg *= 0.86; if (Math.abs(deg) < 4) return void rest(el.current!); turn(el.current!, p.bold, deg); raf.current = requestAnimationFrame(step); };
    step();
  }
  const flask = (
      <div className="flask" ref={el} {...drag} style={spin ? { cursor: "grab" } : undefined}>
        <img src={sharp ? `/b/${p.bold}.webp` : `/b/${p.bold}-6.webp`} alt={alt} width={sharp ? 800 : 300} height={sharp ? 1920 : 720}
          draggable={false} loading={sharp ? "eager" : "lazy"} fetchPriority={sharp ? "high" : "auto"} />
        {spin !== undefined && <canvas width={300} height={720} aria-hidden="true" />}
      </div>
  );
  // `fly`: the bottle travels between the list and its own page.
  return <><i className="gong" />{fly ? <ViewTransition name={`b-${p.slug}`} share="fly" default="none">{flask}</ViewTransition> : flask}</>;
}
