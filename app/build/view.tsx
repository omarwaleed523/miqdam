"use client";
import { useState } from "react";
import { useStore } from "@/components/store.tsx";
import { Price, Thumb } from "@/components/ui.tsx";
import { boldVars } from "@/lib/bold.ts";
import { FULL, ML, PRODUCTS, SET, SIZES, TRIO, bySlug } from "@/lib/catalog.ts";

export default function Build({ testers }: { testers: boolean }) {
  const { lang, t, add } = useStore();
  const [small, setSmall] = useState(testers), [picked, setPicked] = useState<string[]>([]);
  const { count, price } = small ? SET : TRIO, left = count - picked.length;
  const mode = (s: boolean, label: string, v: number) => <button aria-pressed={small === s} onClick={() => { setSmall(s); setPicked([]); }}><strong>{label}</strong><Price v={v} /></button>;
  return (
    <div className="build">
      <h1>{t("Pick a set", "كوّن مجموعتك")}</h1>
      <div className="sizes" role="group" aria-label={t("Set", "المجموعة")}>
        {mode(false, t(`${TRIO.count} full bottles, ${ML}ml`, `${TRIO.count} زجاجات ${ML} مل`), TRIO.price)}
        {mode(true, t(`${SET.count} testers, ${SET.ml}ml`, `${SET.count} عينات ${SET.ml} مل`), SET.price)}
      </div>
      <div className="picks">{PRODUCTS.map((p) => {
        const on = picked.includes(p.slug);
        return <button key={p.slug} className="pick" aria-pressed={on} disabled={!p.inStock || (!on && !left)}
          onClick={() => setPicked(on ? picked.filter((s) => s !== p.slug) : [...picked, p.slug])}>
          <Thumb p={p} /><span><strong className="name" style={boldVars(p.bold)}>{p.name[lang]}</strong>{p.top[lang]}</span><b>{p.bold}</b></button>;
      })}</div>
      <div className="bar">
        <div className="slots" role="img" aria-label={t(`${picked.length} of ${count} picked`, `تم اختيار ${picked.length} من ${count}`)}>{Array.from({ length: count }, (_, n) =>
          <i key={n} data-full={!!picked[n]}>{picked[n] && bySlug(picked[n])!.bold}</i>)}</div>
        <button className="btn grow" disabled={left > 0} onClick={() => {
            if (small) add({ kind: "set", slugs: picked, qty: 1 }); else add(...picked.map((slug) => ({ kind: "bottle" as const, slug, size: FULL, qty: 1 })));
            setPicked([]);
          }}>{left ? t(`Pick ${left} more`, `فاضل ${left}`) : <>{t("Add", "أضف")} <Price v={price} /> {!small && <s>{(SIZES[FULL] * TRIO.count).toLocaleString("en")}</s>}</>}</button>
      </div>
    </div>
  );
}
