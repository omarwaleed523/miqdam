"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useStore } from "./store.tsx";
import { Price } from "./ui.tsx";
import { FULL, ML, PRODUCTS, SIZES } from "@/lib/catalog.ts";

const START = 8, at = (v: number) => (v - 1) / 9;

/** The boldness slider is a dimmer: the ten rooms lie on top of each other and it fades from one to the next. */
export function Hero() {
  const { lang, t, add } = useStore();
  const [k, setK] = useState(START), [touched, setTouched] = useState(false), [want, setWant] = useState([START]);
  const light = useRef<HTMLDivElement>(null), dial = useRef<HTMLInputElement>(null), box = useRef<HTMLDivElement>(null), v = useRef(START), raf = useRef(0);
  const p = PRODUCTS[k - 1], sign = lang === "ar" ? -1 : 1;
  const load = (...ns: number[]) => setWant((w) => (ns.every((n) => w.includes(n)) ? w : [...new Set([...w, ...ns])]));
  useEffect(() => {
    const id = setTimeout(() => load(7, 9), 2500);       // the neighbours, once the first picture has had the connection to itself
    return () => { clearTimeout(id); cancelAnimationFrame(raf.current); };
  }, []);

  function paint() {
    const x = v.current, a = Math.floor(x), pics = light.current!.querySelectorAll("img"), ok = (n: number) => pics[n]?.complete && pics[n].naturalWidth > 0;
    const low = [a, a + 1, ...PRODUCTS.map((q) => q.bold)].find((n) => ok(n - 1)) ?? START;     // a picture still on its way leaves the nearest one standing
    pics.forEach((m, i) => { m.style.opacity = String(i + 1 === low ? 1 : i === a && low === a ? x - a : 0); });
    box.current!.style.setProperty("--p", String(at(x)));
    box.current!.querySelector<HTMLElement>(".slide")!.style.transform = `translateX(${sign * at(x) * 100}%)`;
  }
  useEffect(paint, [lang]);
  function show(next: number) {
    const n = Math.round(next), before = Math.round(v.current);
    v.current = next; dial.current!.value = String(next); paint();
    if (n !== before) { setK(n); navigator.vibrate?.(n * 2); }
  }
  /** Glides to `to`. Taps, drags and keys all end on a whole number. */
  function glide(to: number, ms = 420) {
    cancelAnimationFrame(raf.current);
    const from = v.current, t0 = performance.now(), calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
    const step = (now: number) => {
      const x = calm ? 1 : Math.min(1, (now - t0) / ms), e = 1 - (1 - x) ** 3;
      show(from + (to - from) * e);
      if (x < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  }
  const use = () => { setTouched(true); cancelAnimationFrame(raf.current); load(...PRODUCTS.map((q) => q.bold)); };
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
      <div className="light" ref={light}>{PRODUCTS.map((q) => (
        <picture key={q.slug}>
          {want.includes(q.bold) && <source media="(min-width:900px)" srcSet={`/b/w${q.bold}.webp`} />}
          <img src={want.includes(q.bold) ? `/b/s${q.bold}.webp` : undefined} alt={q === p ? t(`${q.name.en} perfume bottle in front of a carved star screen`, `زجاجة عطر ${q.name.ar} قدام مشربية بنقشة النجمة`) : ""}
            width={1080} height={1350} fetchPriority={q.bold === START ? "high" : "low"} style={q.bold === START ? LIT : undefined} onLoad={paint} />
        </picture>))}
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
          <p className="ends" aria-hidden="true"><span>{t("Quiet", "هادي")}</span><span>{touched ? "" : t("Slide to turn up the light", "حرّك وعلّي النور")}</span><span>{t("Bold", "جريء")}</span></p>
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
// React writes these once and never again, because the objects never change; paint() owns them from then on.
const LIT = { opacity: 1 }, FIRST = { "--p": at(START) } as React.CSSProperties;
