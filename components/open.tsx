"use client";
import { useEffect, useRef, useState } from "react";
import { useStore } from "./store.tsx";
import { Film, LARGE } from "./film.ts";
import { Scene } from "./ui.tsx";
import { ML } from "@/lib/catalog.ts";

const N = 71; // pictures in public/b/o (tall) and public/b/ow (wide)

/** The bottle turns, its cap lifts and it sprays while the section scrolls past, and all of it happens while the bottle is fully in view.
    On phones nothing holds the page. On large screens the picture stays in place for one extra screen, as the stylesheet says. */
export function Open() {
  const { t } = useStore(), track = useRef<HTMLDivElement>(null), [still, setStill] = useState(false);
  useEffect(() => {
    const el = track.current!, canvas = el.querySelector("canvas")!, large = matchMedia(LARGE);
    if (matchMedia("(prefers-reduced-motion:reduce)").matches || (navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return setStill(true);
    let film: Film, near = false, raf = 0, now = -1, last = 0;
    const wanted = () => {
      const r = el.getBoundingClientRect(), from = innerHeight * 0.8, to = large.matches ? innerHeight * 1.15 - r.height : 90;   // the top of the track when the show starts and ends
      return Math.max(0, Math.min(1, (from - r.top) / (from - to))) * (N - 1);
    };
    // Follows the scroll with a little weight, so one notch of a mouse wheel becomes a glide instead of a jump.
    const step = (time: number) => {
      const goal = wanted(), dt = Math.min(64, time - last); last = time;
      now = now < 0 ? goal : now + (goal - now) * (1 - Math.exp(-dt / 110));
      if (Math.abs(goal - now) < 0.02) now = goal;
      film.draw(Math.round(now)); if (near) load(4, 2, 1);
      raf = near && now !== goal ? requestAnimationFrame(step) : 0;
    };
    const ask = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } };
    const start = () => { [canvas.width, canvas.height] = large.matches ? [1440, 810] : [640, 800]; film = new Film(canvas, large.matches ? "ow" : "o", N, ask); if (near) ask(); };
    // Every so many-th picture, starting from where the visitor is: what has been passed comes last.
    const load = (...every: number[]) => film.load(every.flatMap((by) => Array.from({ length: Math.ceil(N / by) }, (_, i) => i * by).sort((x, y) => wait(x) - wait(y))));
    const wait = (i: number) => (i < now ? N + now - i : i - now);
    start(); large.addEventListener("change", start);
    const early = setTimeout(() => { if (!near) load(4); }, 2500);   // enough to move with on a phone connection, once the first screen has its own pictures; the rest waits for a scroll
    const eye = new IntersectionObserver(([e]) => { near = e.isIntersecting; if (near) { ask(); addEventListener("scroll", ask, { passive: true }); } else removeEventListener("scroll", ask); }, { rootMargin: "10% 0px" }); // tall phones: the section starts at 120% of the screen
    eye.observe(el);
    return () => { clearTimeout(early); eye.disconnect(); removeEventListener("scroll", ask); large.removeEventListener("change", start); cancelAnimationFrame(raf); };
  }, []);
  const facts = [
    [t("Extrait de parfum", "إكستريه دو بارفان"), t("The most concentrated kind there is. Start with two sprays.", "أعلى تركيز في العطور. ابدأ ببختين.")],
    [t(`${ML}ml of it`, `${ML} مل كاملة`), t("A few sprays a day, for months.", "كام بخة في اليوم، وتعيش معاك شهور.")],
    [t("A star with twelve points", "نجمة باتناشر ضلع"), t("The one cut into Cairo’s old doors. It is on every label.", "النجمة اللي على أبواب القاهرة القديمة. موجودة على كل ليبل.")],
  ];
  return (
    <section className="open">
      <div className="track" ref={track} data-still={still}>
        <div className="film">
          <h2>{t("Two sprays. That’s all.", "بختين، وكفاية.")}</h2>
          <div role="img" aria-label={t("The bottle opens and sprays", "الزجاجة بتتفتح وبترش")}>
            {still ? <Scene tall={`o/${N - 1}`} wide={`ow/${N - 1}`} loading="lazy" /> : <canvas />}
          </div>
        </div>
      </div>
      <ul className="facts">{facts.map(([h, b]) => <li key={h}><h3>{h}</h3><p>{b}</p></li>)}</ul>
    </section>
  );
}
