"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { useStore } from "@/components/store.tsx";
import { Bars, Inked, Price, Strip, useFit } from "@/components/ui.tsx";
import { Flask } from "@/components/spin.tsx";
import { boldVars } from "@/lib/bold.ts";
import { PRODUCTS, SIZES, TRIO, TRIO_SAVING, ZONES, FREE_SHIPPING_FROM, bySlug, type Size } from "@/lib/catalog.ts";
import { FAMILIES, OCCASIONS, REACH, reach } from "@/lib/labels.ts";

export default function View({ slug }: { slug: string }) {
  const { lang, t, add } = useStore();
  const [size, setSize] = useState<Size>("50ml"), [done, setDone] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const p = bySlug(slug)!, i = lang === "ar" ? 1 : 0, r = reach(p.bold);
  useFit(stage, () => p.bold, [slug, lang]);
  const near = [PRODUCTS.findLast((x) => x.bold < p.bold), PRODUCTS.find((x) => x.bold > p.bold)];
  return (
    <div className="full">
      <div className="product">
        <div className="stage lit" ref={stage} style={boldVars(p.bold)}>
          <Inked><h1 className="name">{p.name[lang]}</h1></Inked>
          <Flask p={p} sharp spin fly alt={t(`${p.name.en} perfume bottle. Drag to turn it.`, `زجاجة عطر ${p.name.ar}. اسحبها علشان تلف.`)} />
        </div>
        <div className="details">
          <p className="story">{p.story[lang]}</p>
          <div className="volume"><strong>{p.bold}</strong><div><Bars k={p.bold} /><p>{t("Boldness, out of 10", "الجرأة، من 10")}</p></div></div>
          <div className="sizes" role="group" aria-label={t("Size", "الحجم")}>{(Object.keys(SIZES) as Size[]).map((s) =>
            <button key={s} aria-pressed={size === s} onClick={() => { setSize(s); setDone(false); }}><strong>{parseInt(s)} {t("ml", "مل")}</strong><Price v={SIZES[s]} /></button>)}
          </div>
          {size === "50ml" && <p className="tip">{t(`Take any ${TRIO.count} and save`, `خد أي ${TRIO.count} ووفّر`)} <Price v={TRIO_SAVING} /></p>}
          <dl className="hours">
            <dt>{t("When you spray", "أول ما ترش")}</dt><dd>{p.top[lang]}</dd>
            <dt>{t("When you arrive", "لما توصل")}</dt><dd>{p.heart[lang]}</dd>
            <dt>{t("When you've left", "بعد ما تمشي")}</dt><dd>{p.base[lang]}</dd>
          </dl>
          <div className="reach"><div aria-hidden="true">{[2, 1, 0].map((n) => <i key={n} data-on={n <= r} />)}</div>
            <p>{t("Who will notice", "مين هياخد باله")}<strong>{REACH[r][i]}</strong></p></div>
          <dl className="specs">
            <dt>{t("Smells", "ريحته")}</dt><dd>{FAMILIES[p.family][i]}</dd>
            <dt>{t("Wear it for", "مناسب لـ")}</dt><dd>{p.occasions.map((o) => OCCASIONS[o][i]).join(lang === "ar" ? "، " : ", ")}</dd>
          </dl>
          <details><summary>{t("Delivery and payment", "التوصيل والدفع")}</summary><div>
            <ul>{Object.values(ZONES).map((z) => <li key={z.en}>{z[lang]}: <Price v={z.fee} /></li>)}<li>{t("Free over", "مجاني فوق")} <Price v={FREE_SHIPPING_FROM} /></li></ul>
            <p>{t("2 to 5 working days. Pay cash at the door.", "من يومين لـ 5 أيام عمل. ادفع كاش عند الباب.")}</p></div></details>
          <div className="bar">
            {done ? <Link className="btn ghost" href="/cart">{t("View cart", "عرض السلة")}</Link> : <strong><Price v={SIZES[size]} /></strong>}
            <button className="btn grow" disabled={!p.inStock} onClick={() => { add({ kind: "bottle", slug, size, qty: 1 }); setDone(true); }}>
              {!p.inStock ? t("Sold out", "نفد") : done ? t("Added. Add another", "تمت. أضف كمان واحد") : t("Add to cart", "أضف للسلة")}</button>
          </div>
        </div>
      </div>
      <div className="near">{near.map((x, n) => x && <div key={x.slug}><h2>{n ? t("Go bolder", "أجرأ") : t("Go softer", "أهدى")}</h2><Strip p={x} still /></div>)}</div>
    </div>
  );
}
