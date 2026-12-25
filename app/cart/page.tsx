"use client";
import Link from "next/link";
import { useStore } from "@/components/store.tsx";
import { Price, Steps, Thumb } from "@/components/ui.tsx";
import { describe, quote } from "@/lib/pricing.ts";
import { FULL, ML, SIZES, SET, TRIO, TRIO_SAVING, FREE_SHIPPING_FROM, bySlug } from "@/lib/catalog.ts";

export default function Cart() {
  const { lang, t, cart, setQty, ready } = useStore();
  if (!ready) return null;
  if (!cart.length) return <div className="narrow"><h1>{t("Your cart is empty", "السلة فارغة")}</h1><p>{t("Start with your number. Five quick questions find the scent that matches it.", "ابدأ برقمك. خمس أسئلة سريعة وتعرف العطر اللي شبهك.")}</p><p className="row"><Link className="btn" href="/quiz">{t("Find your number", "اعرف رقمك")}</Link><Link className="btn ghost" href="/shop">{t("See all ten", "شوف العشرة")}</Link></p></div>;
  const q = quote(cart, "cairo"), left = FREE_SHIPPING_FROM - (q.subtotal - q.discount);
  const full = cart.reduce((s, i) => s + (i.kind === "bottle" && i.size === FULL ? i.qty : 0), 0);
  return (
    <div className="narrow">
      <Steps at={0} />
      <h1>{t("Cart", "السلة")}</h1>
      {cart.map((i, n) => (
        <div className="line item" key={n}>
          <Thumb p={bySlug(i.kind === "set" ? i.slugs[0] : i.slug)!} />
          <span className="grow">{describe(i, lang)}</span>
          <span className="qty"><button aria-label={t("Remove one", "إنقاص")} onClick={() => setQty(n, i.qty - 1)}>−</button>{i.qty}<button aria-label={t("Add one", "زيادة")} onClick={() => setQty(n, i.qty + 1)}>+</button></span>
          <Price v={(i.kind === "set" ? SET.price : SIZES[i.size]) * i.qty} />
        </div>
      ))}
      {q.discount > 0 && <div className="line"><span>{t("Trio discount", "خصم الثلاثية")}</span><span>− <Price v={q.discount} /></span></div>}
      {full % TRIO.count === TRIO.count - 1 && <p className="tip">{t(`One more ${ML}ml bottle and you save`, `زجاجة ${ML} مل كمان وتوفّر`)} <Price v={TRIO_SAVING} />. <Link href="/shop">{t("Pick it", "اختارها")}</Link></p>}
      <div className="line total"><span>{t("Before delivery", "قبل التوصيل")}</span><Price v={q.subtotal - q.discount} /></div>
      {left > 0 && <progress value={FREE_SHIPPING_FROM - left} max={FREE_SHIPPING_FROM} aria-hidden="true" />}
      <p className="muted">{left > 0 ? <>{t("Add for free delivery:", "أضف للتوصيل المجاني:")} <Price v={left} /></> : t("Free delivery unlocked", "التوصيل مجاني")}</p>
      <div className="bar"><strong><Price v={q.subtotal - q.discount} /></strong><Link className="btn grow" href="/checkout">{t("Checkout", "إتمام الطلب")}</Link></div>
    </div>
  );
}
