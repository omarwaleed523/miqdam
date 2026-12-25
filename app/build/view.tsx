"use client";
import Link from "next/link";
import { useState } from "react";
import { useStore } from "@/components/store.tsx";
import { Price, Thumb } from "@/components/ui.tsx";
import { PRODUCTS, SET, SIZES, TRIO, bySlug } from "@/lib/catalog.ts";

export default function Build({ testers }: { testers: boolean }) {
  const { lang, t, add } = useStore();
  const [small, setSmall] = useState(testers), [picked, setPicked] = useState<string[]>([]), [done, setDone] = useState(false);
  const { count, price } = small ? SET : TRIO, left = count - picked.length;
  const mode = (s: boolean, label: string, v: number) => <button aria-pressed={small === s} onClick={() => { setSmall(s); setPicked([]); setDone(false); }}><strong>{label}</strong><Price v={v} /></button>;
  return (
    <div className="build">
      <h1>{small ? t("Test five", "جرّب خمسة") : t("Pick three", "اختار تلاتة")}</h1>
      <div className="sizes" role="group" aria-label={t("Set", "المجموعة")}>
        {mode(false, t(`${TRIO.count} full bottles, 50ml`, `${TRIO.count} زجاجات 50 مل`), TRIO.price)}
        {mode(true, t(`${SET.count} testers, ${SET.ml}ml`, `${SET.count} عينات ${SET.ml} مل`), SET.price)}
      </div>
      <div className="picks">{PRODUCTS.map((p) => {
        const on = picked.includes(p.slug);
        return <button key={p.slug} className="pick" aria-pressed={on} disabled={!p.inStock || (!on && !left)}
          onClick={() => { setDone(false); setPicked(on ? picked.filter((s) => s !== p.slug) : [...picked, p.slug]); }}>
          <Thumb p={p} /><span><strong style={{ fontWeight: 100 + p.bold * 80 }}>{p.name[lang]}</strong>{p.top[lang]}</span><b>{p.bold}</b></button>;
      })}</div>
      <div className="bar">
        <div className="slots" role="img" aria-label={t(`${picked.length} of ${count} picked`, `تم اختيار ${picked.length} من ${count}`)}>{Array.from({ length: count }, (_, n) =>
          <i key={n} data-full={!!picked[n]}>{picked[n] && bySlug(picked[n])!.bold}</i>)}</div>
        {done ? <Link className="btn grow" href="/cart">{t("Added. View cart", "تمت الإضافة. عرض السلة")}</Link>
          : <button className="btn grow" disabled={left > 0} onClick={() => {
            if (small) add({ kind: "set", slugs: picked, qty: 1 }); else for (const slug of picked) add({ kind: "bottle", slug, size: "50ml", qty: 1 });
            setDone(true); setPicked([]);
          }}>{left ? t(`Pick ${left} more`, `فاضل ${left}`) : <>{t("Add", "أضف")} <Price v={price} /> {!small && <s>{(SIZES["50ml"] * TRIO.count).toLocaleString("en")}</s>}</>}</button>}
      </div>
    </div>
  );
}
