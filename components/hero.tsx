"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useStore } from "./store.tsx";
import { Bars, Inked, Price, fit, useFit } from "./ui.tsx";
import { Flask, loadTurn, rest, turn } from "./spin.tsx";
import { boldVars } from "@/lib/bold.ts";
import { FULL, ML, PRODUCTS, SIZES } from "@/lib/catalog.ts";

const START = 8;

/** The boldness dial: dragging it turns the bottle into the next one, thickens the name and grows the gold disc. */
export function Hero() {
  const { lang, t, add } = useStore();
  const [k, setK] = useState(START), [touched, setTouched] = useState(false);
  const stage = useRef<HTMLDivElement>(null), dial = useRef<HTMLInputElement>(null), v = useRef(START), raf = useRef(0);
  const [first] = useState(() => boldVars(START)); // React sets it once; show() owns it from then on
  const p = PRODUCTS[k - 1];
  useFit(stage, () => v.current, [k, lang]);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  function show(next: number) {
    const s = stage.current!, n = Math.round(next), off = (next - n) * 2, before = Math.round(v.current);
    v.current = next; dial.current!.value = String(next);
    for (const [key, val] of Object.entries(boldVars(next))) s.style.setProperty(key, String(val));
    turn(s.querySelector(".flask")!, n, Math.sign(off) * Math.abs(off) ** 1.6 * 90);
    fit(s, next);
    if (n !== before) { setK(n); near(n); navigator.vibrate?.(n * 2); }
  }
  const near = (n: number) => { for (const x of [n, n + 1, n - 1, n + 2, n - 2]) if (x > 0 && x < 11) loadTurn(x); };
  /** Glides to `to`. Taps, drags and keys all end on a whole number. */
  function glide(to: number, ms = 420) {
    cancelAnimationFrame(raf.current);
    const from = v.current, t0 = performance.now(), calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
    const step = (now: number) => {
      const x = calm ? 1 : Math.min(1, (now - t0) / ms), e = 1 - (1 - x) ** 3;
      show(from + (to - from) * e);
      if (x < 1) raf.current = requestAnimationFrame(step); else rest(stage.current!.querySelector(".flask")!);
    };
    raf.current = requestAnimationFrame(step);
  }
  const use = () => { setTouched(true); cancelAnimationFrame(raf.current); near(k); };
  // Touch is read from the finger, not from the slider: iPhones ignore taps beside a slider's thumb.
  // The finger takes the dial only on a tap, or after 8px of movement that is more sideways than up or down. Otherwise it is scrolling.
  const from = useRef<{ x: number; y: number } | null>(null), aim = useRef<number | null>(null);
  const read = (e: React.PointerEvent) => {
    const b = e.currentTarget.getBoundingClientRect(), x = (e.clientX - b.x) / b.width;
    return aim.current = Math.min(10, Math.max(1, (lang === "ar" ? 1 - x : x) * 10 + 0.5));
  };
  const moved = (e: React.PointerEvent) => [Math.abs(e.clientX - from.current!.x), Math.abs(e.clientY - from.current!.y)];
  const land = () => { if (aim.current !== null) glide(Math.round(aim.current), 260); from.current = aim.current = null; };

  return (
    <section className="hero">
      <div className="stage lit" ref={stage} style={first}>
        <Inked><p className="ask">{t("How bold are you today?", "جرأتك كام النهارده؟")}</p><p className="name">{p.name[lang]}</p></Inked>
        <Flask p={p} sharp spin={false} alt={t(`${p.name.en} perfume bottle`, `زجاجة عطر ${p.name.ar}`)} />
      </div>
      <div className="deck">
        <h1 className="sr">{t("MIQDAM perfumes: choose how bold you want to be, from 1 to 10", "عطور مقدام: اختار جرأتك من 1 لـ 10")}</h1>
        <p className="ends" aria-hidden="true"><span>{t("Quiet", "هادي")}</span><span>{touched ? "" : t("Slide to choose", "حرّك واختار")}</span><span>{t("Bold", "جريء")}</span></p>
        <div className="dial" data-touched={touched}
          onPointerDown={(e) => { from.current = { x: e.clientX, y: e.clientY }; e.currentTarget.setPointerCapture(e.pointerId); }}
          onPointerMove={(e) => {
            if (!from.current) return;
            if (aim.current === null) { const [x, y] = moved(e); if (x < 8 || x <= y) return; use(); }
            cancelAnimationFrame(raf.current); show(read(e));
          }}
          onPointerUp={(e) => { if (from.current && (aim.current !== null || Math.max(...moved(e)) < 8)) { use(); read(e); } land(); }} onPointerCancel={land}>
          <Bars k={k} />
          <input ref={dial} type="range" min={1} max={10} defaultValue={START} aria-label={t("Boldness", "الجرأة")}
            aria-valuetext={t(`${k} of 10, ${p.name.en}`, `${k} من 10، ${p.name.ar}`)} onChange={(e) => { use(); glide(+e.target.value); }} />
        </div>
        <p className="say"><strong>{k}</strong><span>{p.story[lang]}</span></p>
        <div className="row">
          <button className="btn grow" disabled={!p.inStock} onClick={() => add({ kind: "bottle", slug: p.slug, size: FULL, qty: 1 })}>
            {!p.inStock ? t("Sold out", "نفد") : <>{t(`Add ${ML}ml`, `أضف ${ML} مل`)} <Price v={SIZES[FULL]} /></>}</button>
          <Link className="btn ghost" href={`/product/${p.slug}`}>{t("See it", "شوفه")}</Link>
        </div>
      </div>
    </section>
  );
}
