"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useStore } from "./store.tsx";
import { Film, LARGE } from "./film.ts";
import { Price, Scene } from "./ui.tsx";
import { FULL, ML, PRODUCTS, SIZES } from "@/lib/catalog.ts";

const START = 8, STEP = 15, at = (v: number) => (v - 1) / 9;
/** Which picture belongs to slider position v: 15 per step. The bottle leaves and arrives slowly and turns fastest halfway, where one perfume becomes the next. */
const frame = (v: number) => { const n = Math.round(v), off = (v - n) * 2; return (n - 1 + (Math.sign(off) * Math.abs(off) ** 1.6) / 2) * STEP; };
const range = (from: number, to: number, by = 1) => Array.from({ length: Math.floor((to - from) / by) + 1 }, (_, i) => from + i * by);

/** The boldness slider turns the bottle into the next perfume and brings the light up. */
export function Hero() {
  const { lang, t, add } = useStore();
  const [k, setK] = useState(START), [touched, setTouched] = useState(false);
  const light = useRef<HTMLDivElement>(null), dial = useRef<HTMLInputElement>(null), box = useRef<HTMLDivElement>(null), film = useRef<Film>(null), v = useRef(START), raf = useRef(0);
  const p = PRODUCTS[k - 1], sign = lang === "ar" ? -1 : 1;
  /** Every third picture first, so even a quick first pull turns the bottle; then the rest, nearest step first. */
  const load = (steps: number) => { const c = (Math.round(v.current) - 1) * STEP; film.current!.load([3, 1].flatMap((by) => range(0, steps - 1).flatMap((d) => [...range(c + d * STEP, c + (d + 1) * STEP, by), ...range(c - (d + 1) * STEP, c - d * STEP, by).reverse()]))); };
  useEffect(() => {
    const large = matchMedia(LARGE), canvas = light.current!.querySelector("canvas")!;
    const start = () => { [canvas.width, canvas.height] = large.matches ? [1280, 720] : [640, 800]; film.current = new Film(canvas, large.matches ? "rw" : "r", 9 * STEP + 1, () => film.current!.draw(Math.round(frame(v.current)))); };
    start(); large.addEventListener("change", start);
    const id = setTimeout(() => load(1), 1500);       // the two turns next to the first perfume, once its own picture has had the connection to itself
    return () => { clearTimeout(id); cancelAnimationFrame(raf.current); large.removeEventListener("change", start); };
  }, []);

  function place() {
    box.current!.style.setProperty("--p", String(at(v.current)));
    box.current!.querySelector<HTMLElement>(".slide")!.style.transform = `translateX(${sign * at(v.current) * 100}%)`;
  }
  useEffect(place, [lang]);
  function show(next: number) {
    const n = Math.round(next), before = Math.round(v.current);
    v.current = next; dial.current!.value = String(next); place();
    if (film.current!.draw(Math.round(frame(next)))) light.current!.dataset.turning = "";
    if (n !== before) { setK(n); load(2); navigator.vibrate?.(n * 2); }
  }
  /** At rest the sharp picture takes over from the turning one. */
  const rest = () => requestAnimationFrame(() => light.current?.querySelector("img")!.decode().catch(() => {}).then(() => { if (Number.isInteger(v.current)) delete light.current?.dataset.turning; }));
  /** Glides to `to`. Taps, drags and keys all end on a whole number. */
  function glide(to: number, ms = 420) {
    cancelAnimationFrame(raf.current);
    const from = v.current, t0 = performance.now(), calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
    const step = (now: number) => {
      const x = calm ? 1 : Math.min(1, (now - t0) / ms), e = 1 - (1 - x) ** 3;
      show(from + (to - from) * e);
      if (x < 1) raf.current = requestAnimationFrame(step); else rest();
    };
    raf.current = requestAnimationFrame(step);
  }
  const use = () => { setTouched(true); cancelAnimationFrame(raf.current); load(3); };
  // Touch is read from the finger, not from the slider: iPhones ignore taps beside a slider's thumb.
  // The finger takes the slider only on a tap, or after 8px of movement that is more sideways than up or down. Otherwise it is scrolling.
  const from = useRef<{ x: number; y: number } | null>(null), aim = useRef<number | null>(null);
  const read = (e: React.PointerEvent) => {
    const b = e.currentTarget.getBoundingClientRect(), x = (e.clientX - b.x - 28) / (b.width - 56);
    return aim.current = Math.min(10, Math.max(1, 1 + (lang === "ar" ? 1 - x : x) * 9));
  };
  const moved = (e: React.PointerEvent) => [Math.abs(e.clientX - from.current!.x), Math.abs(e.clientY - from.current!.y)];
  const land = () => { if (aim.current !== null) glide(Math.round(aim.current), 260); from.current = aim.current = null; };

  return (
    <section className="hero">
      <div className="light" ref={light}>
        <Scene tall={`s${k}`} wide={`w${k}`} alt={t(`${p.name.en} perfume bottle in front of a carved star screen`, `زجاجة عطر ${p.name.ar} قدام مشربية بنقشة النجمة`)} fetchPriority="high" />
        <canvas aria-hidden="true" />
      </div>
      <div className="deck">
        <h1>{t("How bold are you today?", "جرأتك كام النهارده؟")}</h1>
        <div className="turner">
          <div className="dial" ref={box} data-touched={touched} style={FIRST}
            onPointerDown={(e) => { from.current = { x: e.clientX, y: e.clientY }; e.currentTarget.setPointerCapture(e.pointerId); }}
            onPointerMove={(e) => {
              if (!from.current) return;
              if (aim.current === null) { const [x, y] = moved(e); if (x < 8 || x <= y) return; use(); }
              cancelAnimationFrame(raf.current); show(read(e));
            }}
            onPointerUp={(e) => { if (from.current && (aim.current !== null || Math.max(...moved(e)) < 8)) { use(); read(e); } land(); }} onPointerCancel={land}>
            <div className="rail" aria-hidden="true">{PRODUCTS.map((q) => <i key={q.bold} data-on={q.bold <= k} />)}</div>
            <div className="slide" aria-hidden="true"><span className="knob">{k}</span></div>
            <input ref={dial} type="range" min={1} max={10} defaultValue={START} aria-label={t("Boldness", "الجرأة")}
              aria-valuetext={t(`${k} of 10, ${p.name.en}`, `${k} من 10، ${p.name.ar}`)} onChange={(e) => { use(); glide(+e.target.value); }} />
          </div>
          <p className="ends" aria-hidden="true"><span>{t("Quiet", "هادي")}</span><span>{touched ? "" : t("Slide to turn it", "حرّك ولفّها")}</span><span>{t("Bold", "جريء")}</span></p>
        </div>
        <div>
          <p className="now" key={k}><strong>{p.name[lang]}</strong><span>{p.top[lang]}</span></p>
          <div className="row">
            <button className="btn grow" disabled={!p.inStock} onClick={() => add({ kind: "bottle", slug: p.slug, size: FULL, qty: 1 })}>
              {!p.inStock ? t("Sold out", "نفد") : <>{t(`Add ${ML}ml`, `أضف ${ML} مل`)} <Price v={SIZES[FULL]} /></>}</button>
            <Link className="btn ghost" href={`/product/${p.slug}`}>{t("See it", "شوفه")}</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
// React writes this once and never again, because the object never changes; place() owns it from then on.
const FIRST = { "--p": at(START) } as React.CSSProperties;
