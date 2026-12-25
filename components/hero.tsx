"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useStore } from "./store.tsx";
import { Bars, Inked, Price, fit, useFit } from "./ui.tsx";
import { Flask, loadTurn, rest, turn } from "./spin.tsx";
import { boldVars } from "@/lib/bold.ts";
import { PRODUCTS, SIZES } from "@/lib/catalog.ts";

const START = 8;

/** The boldness dial: dragging it turns the bottle into the next one, thickens the name and grows the gold disc. */
export function Hero() {
  const { lang, t, add } = useStore();
  const [k, setK] = useState(START), [done, setDone] = useState(false), [touched, setTouched] = useState(false);
  const stage = useRef<HTMLDivElement>(null), dial = useRef<HTMLInputElement>(null), v = useRef(START), raf = useRef(0), used = useRef(false);
  const [first] = useState(() => boldVars(START)); // React sets it once; show() owns it from then on
  const p = PRODUCTS[k - 1];
  useFit(stage, () => v.current, [k, lang]);

  function show(next: number) {
    const s = stage.current!, n = Math.round(next), off = (next - n) * 2, before = Math.round(v.current);
    v.current = next; dial.current!.value = String(next);
    for (const [key, val] of Object.entries(boldVars(next))) s.style.setProperty(key, String(val));
    turn(s.querySelector(".flask")!, n, Math.sign(off) * Math.abs(off) ** 1.6 * 90);
    fit(s, next);
    if (n !== before) { setK(n); setDone(false); if (used.current) navigator.vibrate?.(n * 2); }
  }
  /** Glides to `to`. Taps, drags and keys all end on a whole number. */
  function glide(to: number, ms = 420, then = () => {}) {
    cancelAnimationFrame(raf.current);
    const from = v.current, t0 = performance.now(), calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
    const step = (now: number) => {
      const x = calm ? 1 : Math.min(1, (now - t0) / ms), e = 1 - (1 - x) ** 3;
      show(from + (to - from) * e);
      if (x < 1) raf.current = requestAnimationFrame(step); else { rest(stage.current!.querySelector(".flask")!); then(); }
    };
    raf.current = requestAnimationFrame(step);
  }
  const use = () => { used.current = true; setTouched(true); cancelAnimationFrame(raf.current); for (let d = 0; d < 10; d++) for (const n of [k - d, k + d]) if (n > 0 && n < 11) loadTurn(n); };
  // Touch is read from the finger, not from the slider: iPhones ignore taps beside a slider's thumb.
  const aim = useRef<number | null>(null), began = useRef(START);
  const read = (e: React.PointerEvent) => {
    const b = e.currentTarget.getBoundingClientRect(), x = (e.clientX - b.x) / b.width;
    return aim.current = Math.min(10, Math.max(1, (lang === "ar" ? 1 - x : x) * 10 + 0.5));
  };
  const land = () => { if (aim.current !== null) glide(Math.round(aim.current), 260); aim.current = null; };

  // One look at what the dial does: once the pictures for 8 to 10 are in, the gold floods the screen and draws back.
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion:reduce)").matches || (navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
    const id = setTimeout(async () => {
      await Promise.all([new Promise((r) => setTimeout(r, 1700)), ...[8, 9, 10].flatMap(loadTurn).map((m) => m.decode().catch(() => {}))]);
      if (stage.current && !used.current && scrollY < 80 && !document.hidden) glide(10, 1500, () => setTimeout(() => { if (stage.current && !used.current) glide(START, 1300); }, 700));
    }, 500);
    return () => { clearTimeout(id); cancelAnimationFrame(raf.current); };
  }, []);

  return (
    <section className="hero">
      <div className="stage lit" ref={stage} style={first}>
        <Inked><p className="ask">{t("How bold are you today?", "جرأتك كام النهارده؟")}</p><p className="name">{p.name[lang]}</p></Inked>
        <Flask p={p} sharp spin={false} alt={t(`${p.name.en} perfume bottle`, `زجاجة عطر ${p.name.ar}`)} />
      </div>
      <div className="deck">
        <h1 className="sr">{t("MIQDAM perfumes: choose how bold you want to be, from 1 to 10", "عطور مقدام: اختار جرأتك من 1 لـ 10")}</h1>
        <div className="dial" data-touched={touched} onPointerUp={land}
          onPointerCancel={() => { aim.current = null; glide(began.current, 260); }} // the finger was scrolling the page
          onPointerDown={(e) => { use(); began.current = k; e.currentTarget.setPointerCapture(e.pointerId); glide(read(e), 200); }}
          onPointerMove={(e) => { if (aim.current !== null) { cancelAnimationFrame(raf.current); show(read(e)); } }}>
          <Bars k={k} />
          <input ref={dial} type="range" min={1} max={10} defaultValue={START} aria-label={t("Boldness", "الجرأة")}
            aria-valuetext={t(`${k} of 10, ${p.name.en}`, `${k} من 10، ${p.name.ar}`)} onChange={(e) => { use(); glide(+e.target.value); }} />
        </div>
        <p className="say"><strong>{k}</strong><span>{p.story[lang]}</span></p>
        <div className="row">
          <button className="btn grow" disabled={!p.inStock} onClick={() => { add({ kind: "bottle", slug: p.slug, size: "50ml", qty: 1 }); setDone(true); }}>
            {!p.inStock ? t("Sold out", "نفد") : done ? t("Added", "تمت الإضافة") : <>{t("Add 50ml", "أضف 50 مل")} <Price v={SIZES["50ml"]} /></>}</button>
          <Link className="btn ghost" href={done ? "/cart" : `/product/${p.slug}`}>{done ? t("Cart", "السلة") : t("See it", "شوفه")}</Link>
        </div>
      </div>
    </section>
  );
}
