"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { useStore } from "./store.tsx";
import { Flask } from "./spin.tsx";
import { boldVars } from "@/lib/bold.ts";
import { BRAND, FREE_SHIPPING_FROM, SIZES, TRIO, type Product } from "@/lib/catalog.ts";

export const Price = ({ v }: { v: number }) => {
  const { lang } = useStore();
  return <span dir={lang === "ar" ? "rtl" : "ltr"} className="price">{v.toLocaleString("en")} {lang === "ar" ? "ج.م" : "EGP"}</span>;
};

/** The name, one weight per step. Arabic letters are split only where they do not join. */
export function Wordmark() {
  const { lang } = useStore();
  const parts = lang === "ar" ? ["مقد", "ا", "م"] : [...BRAND.name];
  return <span className="wordmark"><span className="sr">{lang === "ar" ? BRAND.ar : BRAND.name}</span>
    {parts.map((c, i) => <span key={i} aria-hidden="true" style={{ "--n": i / (parts.length - 1) } as CSSProperties}>{c}</span>)}</span>;
}

/** Ten bars from hairline to slab, filled up to `k`. */
export const Bars = ({ k }: { k: number }) => <span className="bars" aria-hidden="true">{Array.from({ length: 10 }, (_, n) =>
  <i key={n} data-on={n < k} data-at={n === k - 1} style={{ "--n": n } as CSSProperties} />)}</span>;

/** Prints its children twice: in the page ink, and in black exactly where the gold disc passes behind them. */
export const Inked = ({ children }: { children: React.ReactNode }) => <>
  <div className="words">{children}</div>
  <div className="words gilt" aria-hidden="true">{children}</div>
</>;

/** Sizes `.name` so it spans the stage: hairline names take 74% of the width, slabs take all of it. */
export function fit(stage: HTMLElement, v: number) {
  const n = stage.querySelector<HTMLElement>(".name")!, now = parseFloat(getComputedStyle(n).fontSize), ar = document.dir === "rtl";
  const wide = Math.min(stage.clientWidth - 28, 900) * (0.74 + (0.26 * (v - 1)) / 9);
  stage.style.setProperty("--fs", `${Math.min((now * wide) / n.offsetWidth, stage.clientHeight * (ar ? 0.235 : 0.36))}px`);
}
export function useFit(ref: React.RefObject<HTMLElement | null>, v: () => number, deps: unknown[]) {
  useLayoutEffect(() => {
    const run = () => ref.current && fit(ref.current, v());
    run(); document.fonts.ready.then(run);
    const o = new ResizeObserver(run); o.observe(ref.current!);
    return () => o.disconnect();
  }, deps);
}

/** One perfume as a full-width band: its ground, its disc, its weight of lettering. */
export function Strip({ p, still }: { p: Product; still?: boolean }) {
  const { lang, t, add } = useStore();
  const [done, setDone] = useState(false);
  return (
    <article className="strip" style={boldVars(p.bold)}>
      <Link href={`/product/${p.slug}`}>
        <Flask p={p} fly={!still} />
        <Inked><h2 className="name">{p.name[lang]}</h2><p>{p.top[lang]}</p><p><strong><Price v={SIZES["50ml"]} /></strong> {t("for 50ml", "لـ 50 مل")}</p></Inked>
      </Link>
      <button className="btn dark" disabled={!p.inStock} onClick={() => {
        add({ kind: "bottle", slug: p.slug, size: "50ml", qty: 1 }); setDone(true); setTimeout(() => setDone(false), 1800);
      }}>{!p.inStock ? t("Sold out", "نفد") : done ? t("Added", "تمت الإضافة") : t("Add 50ml", "أضف 50 مل")}</button>
    </article>
  );
}

/** Small picture of a perfume, for lists. */
export const Thumb = ({ p }: { p: Product }) => <span className="thumb" style={boldVars(p.bold)}><Flask p={p} /></span>;

const LINKS = [["/shop", "All ten scents", "العطور العشرة"], ["/quiz", "Find your number", "اعرف رقمك"], ["/build", "Pick a set", "كوّن مجموعتك"], ["/track", "Track an order", "تتبع طلبك"], ["/policies", "Delivery & returns", "التوصيل والاسترجاع"]];

export function Header() {
  const { lang, setLang, t, cart } = useStore();
  const n = cart.reduce((s, i) => s + i.qty, 0), menu = useRef<HTMLDialogElement>(null), path = usePathname();
  useEffect(() => menu.current?.close(), [path]);
  const i = lang === "ar" ? 2 : 1, other = lang === "en" ? "ar" : "en";
  return (
    <header className="header">
      <Link href="/" className="logo"><Wordmark /></Link>
      <nav aria-label={t("Main", "الرئيسية")}>{LINKS.slice(0, 3).map((l) => <Link key={l[0]} href={l[0]}>{l[i]}</Link>)}</nav>
      <button lang={other} onClick={() => setLang(other)}>{lang === "en" ? "عربي" : "English"}</button>
      <Link href="/cart">{t("Cart", "السلة")} {n > 0 && <b key={n}>{n}</b>}</Link>
      <button className="burger" onClick={() => menu.current!.showModal()}>{t("Menu", "القائمة")}</button>
      <span className="sr" role="status">{n > 0 && t(`${n} in cart`, `${n} في السلة`)}</span>
      <dialog ref={menu} className="menu" aria-label={t("Menu", "القائمة")} onClick={(e) => { if ((e.target as HTMLElement).closest("a")) menu.current!.close(); }}>
        <button onClick={() => menu.current!.close()}>{t("Close", "إغلاق")}</button>
        <nav>{LINKS.map((l, x) => <Link key={l[0]} href={l[0]} style={{ fontWeight: 900 - x * 180 }}>{l[i]}</Link>)}</nav>
      </dialog>
    </header>
  );
}

export function Footer() {
  const { lang, t } = useStore();
  return (
    <footer>
      <p>{t("Free delivery over", "توصيل مجاني فوق")} <Price v={FREE_SHIPPING_FROM} />. {t("Any three 50ml bottles for", "أي 3 زجاجات 50 مل بـ")} <Price v={TRIO.price} />.</p>
      <div className="row">{LINKS.map((l) => <Link key={l[0]} href={l[0]}>{l[lang === "ar" ? 2 : 1]}</Link>)}</div>
      <div className="sign" aria-hidden="true"><Wordmark /></div>
    </footer>
  );
}
