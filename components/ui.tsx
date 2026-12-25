"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, type CSSProperties } from "react";
import { useStore } from "./store.tsx";
import { Flask } from "./spin.tsx";
import { boldVars } from "@/lib/bold.ts";
import { BRAND, FREE_SHIPPING_FROM, FULL, ML, SIZES, TRIO, type Product } from "@/lib/catalog.ts";

export const Price = ({ v }: { v: number }) => {
  const { lang } = useStore();
  return <span dir={lang === "ar" ? "rtl" : "ltr"} className="price">{v.toLocaleString("en")} {lang === "ar" ? "ج.م" : "EGP"}</span>;
};

/** The name, lettered as on the label. */
export const Wordmark = () => <span className="wordmark">{useStore().lang === "ar" ? BRAND.ar : BRAND.name}</span>;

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
  return (
    <article className="strip" style={boldVars(p.bold)}>
      <Link href={`/product/${p.slug}`}>
        <Flask p={p} fly={!still} />
        <Inked><h2 className="name">{p.name[lang]}</h2><p>{p.top[lang]}</p>{p.like && <p>{t("Inspired by", "مستوحى من")} {p.like}</p>}<p><strong><Price v={SIZES[FULL]} /></strong> {t(`for ${ML}ml`, `لـ ${ML} مل`)}</p></Inked>
      </Link>
      <button className="btn dark" disabled={!p.inStock} onClick={() => add({ kind: "bottle", slug: p.slug, size: FULL, qty: 1 })}>
        {!p.inStock ? t("Sold out", "نفد") : t(`Add ${ML}ml`, `أضف ${ML} مل`)}</button>
    </article>
  );
}

/** Small picture of a perfume, for lists. */
export const Thumb = ({ p }: { p: Product }) => <span className="thumb" style={boldVars(p.bold)}><Flask p={p} /></span>;

const LINKS = [["/shop", "All ten scents", "العطور العشرة"], ["/quiz", "Find your number", "اعرف رقمك"], ["/build", "Pick a set", "كوّن مجموعتك"], ["/track", "Track your order", "تتبع طلبك"], ["/policies", "Delivery & returns", "التوصيل والاسترجاع"]];

export function Header() {
  const { lang, setLang, t, cart } = useStore();
  const n = cart.reduce((s, i) => s + i.qty, 0), menu = useRef<HTMLDialogElement>(null), path = usePathname();
  useEffect(() => menu.current?.close(), [path]);
  const i = lang === "ar" ? 2 : 1, other = lang === "en" ? "ar" : "en", here = (href: string) => (path === href ? "page" : undefined);
  return (
    <header className="header">
      <a className="skip" href="#main">{t("Skip to content", "انتقل للمحتوى")}</a>
      <Link href="/" className="logo"><Wordmark /></Link>
      <nav aria-label={t("Main", "الرئيسية")}>{LINKS.slice(0, 3).map((l) => <Link key={l[0]} href={l[0]} aria-current={here(l[0])}>{l[i]}</Link>)}</nav>
      <button lang={other} onClick={() => setLang(other)}>{lang === "en" ? "عربي" : "English"}</button>
      <Link href="/cart">{t("Cart", "السلة")} {n > 0 && <b key={n}>{n}</b>}</Link>
      <button className="burger" onClick={() => menu.current!.showModal()}>{t("Menu", "القائمة")}</button>
      <dialog ref={menu} className="menu" aria-label={t("Menu", "القائمة")} onClick={(e) => { if ((e.target as HTMLElement).closest("a")) menu.current!.close(); }}>
        <button onClick={() => menu.current!.close()}>{t("Close", "إغلاق")}</button>
        <nav>{LINKS.map((l) => <Link key={l[0]} href={l[0]} aria-current={here(l[0])}>{l[i]}</Link>)}</nav>
      </dialog>
    </header>
  );
}

/** What just changed in the cart, with a way to take it back. */
export function Toast() {
  const { t, note, undo } = useStore(), path = usePathname();
  return <div role="status">{note && <div className="toast" key={note.text}><span>{note.text}</span>
    <button onClick={undo}>{t("Undo", "تراجع")}</button>{path !== "/cart" && <Link href="/cart">{t("View cart", "عرض السلة")}</Link>}</div>}</div>;
}

/** Where the customer is between the cart and a placed order. */
export function Steps({ at }: { at: 0 | 1 | 2 }) {
  const { t } = useStore();
  return <ol className="progress" aria-label={t("Order steps", "خطوات الطلب")}>{[t("Cart", "السلة"), t("Your details", "بياناتك"), t("Done", "تم")].map((s, n) =>
    <li key={s} aria-current={n === at ? "step" : undefined} data-past={n < at}>{s}</li>)}</ol>;
}

export function Footer() {
  const { lang, t } = useStore();
  return (
    <footer>
      <p>{t("Free delivery over", "توصيل مجاني فوق")} <Price v={FREE_SHIPPING_FROM} />. {t(`Any three ${ML}ml bottles for`, `أي 3 زجاجات ${ML} مل بـ`)} <Price v={TRIO.price} />.</p>
      <div className="row">{LINKS.map((l) => <Link key={l[0]} href={l[0]}>{l[lang === "ar" ? 2 : 1]}</Link>)}</div>
      <div className="sign" aria-hidden="true"><Wordmark /></div>
    </footer>
  );
}
