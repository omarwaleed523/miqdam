"use client";
import { useEffect, useRef, useState } from "react";
import { useStore } from "./store.tsx";
import { ML } from "@/lib/catalog.ts";

const N = 36; // pictures in public/b/o

/** The bottle turns, its cap lifts and it sprays while the section scrolls past. The page itself never stops or slows down. */
export function Open() {
  const { t } = useStore(), film = useRef<HTMLDivElement>(null), [still, setStill] = useState(false);
  useEffect(() => {
    const el = film.current!, g = el.querySelector("canvas")!.getContext("2d")!, pics: HTMLImageElement[] = [];
    if (matchMedia("(prefers-reduced-motion:reduce)").matches || (navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return setStill(true);
    let shown = -1, raf = 0;
    const ready = (i: number) => pics[i]?.complete && pics[i].naturalWidth > 0;
    const draw = () => {
      raf = 0;
      const r = el.getBoundingClientRect(), p = (innerHeight - r.top) / (innerHeight + r.height);
      let i = Math.max(0, Math.min(N - 1, Math.round(((p - 0.2) / 0.5) * (N - 1))));
      while (i > 0 && !ready(i)) i--;
      if (i !== shown && ready(i)) { shown = i; g.drawImage(pics[i], 0, 0); }
    };
    const ask = () => { raf ||= requestAnimationFrame(draw); };
    const load = () => { for (const step of [5, 1]) for (let i = 0; i < N; i += step) if (!pics[i]) { const m = pics[i] = new Image(); m.onload = ask; m.src = `/b/o/${i}.webp`; } }; // every fifth first, so it moves early
    const eye = new IntersectionObserver(([e]) => { if (e.isIntersecting) { load(); ask(); addEventListener("scroll", ask, { passive: true }); } else removeEventListener("scroll", ask); }, { rootMargin: "25% 0px" });
    eye.observe(el);
    return () => { eye.disconnect(); removeEventListener("scroll", ask); cancelAnimationFrame(raf); };
  }, []);
  const facts = [
    [t("Extrait de parfum", "إكستريه دو بارفان"), t("The most concentrated kind there is. Start with two sprays.", "أعلى تركيز في العطور. ابدأ ببختين.")],
    [t(`${ML}ml of it`, `${ML} مل كاملة`), t("A few sprays a day, for months.", "كام بخة في اليوم، وتعيش معاك شهور.")],
    [t("A star with twelve points", "نجمة باتناشر ضلع"), t("The one cut into Cairo’s old doors. It is on every label.", "النجمة اللي على أبواب القاهرة القديمة. موجودة على كل ليبل.")],
  ];
  return (
    <section className="open">
      <div className="wrap"><h2>{t("Two sprays. That’s all.", "بختين، وكفاية.")}</h2></div>
      <div className="film" ref={film} role="img" aria-label={t("The bottle opens and sprays", "الزجاجة بتتفتح وبترش")}>
        {still ? <img src={`/b/o/${N - 1}.webp`} alt="" loading="lazy" /> : <canvas width={640} height={800} />}
      </div>
      <ul className="facts">{facts.map(([h, b]) => <li key={h}><h3>{h}</h3><p>{b}</p></li>)}</ul>
    </section>
  );
}
