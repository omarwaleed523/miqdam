"use client";
import { useState } from "react";
import { useStore } from "@/components/store.tsx";
import { Card, Coin, Price, Shot } from "@/components/ui.tsx";
import { FULL, PRODUCTS, SIZES, TRIO, TRIO_SAVING, ZONES, FREE_SHIPPING_FROM, bySlug, type Size } from "@/lib/catalog.ts";
import { FAMILIES, OCCASIONS, REACH, reach } from "@/lib/labels.ts";

export default function View({ slug }: { slug: string }) {
  const { lang, t, add } = useStore();
  const [size, setSize] = useState<Size>(FULL);
  const p = bySlug(slug)!, i = lang === "ar" ? 1 : 0, r = reach(p.bold);
  const near = [PRODUCTS.findLast((x) => x.bold < p.bold), PRODUCTS.find((x) => x.bold > p.bold)].filter((x) => x !== undefined);
  return (
    <div className="full">
      <div className="product">
        <div className="gallery" tabIndex={0} role="group" aria-label={t("Pictures", "الصور")}>
          <Shot p={p} fly fetchPriority="high" />
          <Shot p={p} src={`/b/c${p.bold}.webp`} alt={t(`The label of ${p.name.en} up close`, `ليبل ${p.name.ar} من قريب`)} loading="lazy" />
        </div>
        <div className="details">
          <div className="named"><h1>{p.name[lang]}</h1><Coin n={p.bold} /></div>
          {p.like && <p className="tip">{t("Inspired by", "مستوحى من")} <strong>{p.like}</strong></p>}
          <p className="lead">{p.story[lang]}</p>
          <div className="sizes" role="group" aria-label={t("Size", "الحجم")}>{(Object.keys(SIZES) as Size[]).map((s) =>
            <button key={s} aria-pressed={size === s} onClick={() => setSize(s)}><strong>{parseInt(s)} {t("ml", "مل")}</strong><Price v={SIZES[s]} /></button>)}
          </div>
          {size === FULL && <p className="tip">{t(`Take any ${TRIO.count} and save`, `خد أي ${TRIO.count} ووفّر`)} <Price v={TRIO_SAVING} /></p>}
          <dl className="hours">
            <div><dt>{t("When you spray", "أول ما ترش")}</dt><dd>{p.top[lang]}</dd></div>
            <div><dt>{t("When you arrive", "لما توصل")}</dt><dd>{p.heart[lang]}</dd></div>
            <div><dt>{t("When you’ve left", "بعد ما تمشي")}</dt><dd>{p.base[lang]}</dd></div>
          </dl>
          <div className="reach"><div aria-hidden="true">{[2, 1, 0].map((n) => <i key={n} data-on={n <= r} />)}</div>
            <p>{t("Who will notice", "مين هياخد باله")}<strong>{REACH[r][i]}</strong></p></div>
          <dl className="specs">
            <dt>{t("Boldness", "الجرأة")}</dt><dd>{t(`${p.bold} out of 10`, `${p.bold} من 10`)}</dd>
            <dt>{t("Strength", "التركيز")}</dt><dd>{t("Extrait de parfum", "إكستريه دو بارفان")}</dd>
            <dt>{t("Smells", "ريحته")}</dt><dd>{FAMILIES[p.family][i]}</dd>
            <dt>{t("Wear it for", "مناسب لـ")}</dt><dd>{p.occasions.map((o) => OCCASIONS[o][i]).join(lang === "ar" ? "، " : ", ")}</dd>
          </dl>
          <details><summary>{t("Delivery and payment", "التوصيل والدفع")}</summary><div>
            <ul>{Object.values(ZONES).map((z) => <li key={z.en}>{z[lang]}: <Price v={z.fee} /></li>)}<li>{t("Free over", "مجاني فوق")} <Price v={FREE_SHIPPING_FROM} /></li></ul>
            <p>{t("2 to 5 working days. Pay cash at the door.", "من يومين لـ 5 أيام عمل. ادفع كاش عند الباب.")}</p></div></details>
          <div className="bar">
            <strong><Price v={SIZES[size]} /></strong>
            <button className="btn grow" disabled={!p.inStock} onClick={() => add({ kind: "bottle", slug, size, qty: 1 })}>
              {!p.inStock ? t("Sold out", "نفد") : t("Add to cart", "أضف للسلة")}</button>
          </div>
        </div>
      </div>
      <section className="near wrap"><h2>{near.length === 2 ? t("One softer, one bolder", "واحد أهدى، وواحد أجرأ") : p.bold === 1 ? t("One step bolder", "خطوة أجرأ") : t("One step softer", "خطوة أهدى")}</h2>
        <div className="grid">{near.map((x) => <Card key={x.slug} p={x} still />)}</div></section>
    </div>
  );
}
