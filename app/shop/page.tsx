"use client";
import { useState } from "react";
import { useStore } from "@/components/store.tsx";
import { Strip } from "@/components/ui.tsx";
import { PRODUCTS } from "@/lib/catalog.ts";
import { FAMILIES, GENDERS, OCCASIONS } from "@/lib/labels.ts";

export default function Shop() {
  const { lang, t } = useStore();
  const [q, setQ] = useState(""), [family, setFamily] = useState(""), [gender, setGender] = useState(""), [occasion, setOccasion] = useState("");
  const i = lang === "ar" ? 1 : 0;
  const list = PRODUCTS.filter((p) =>
    (!family || p.family === family) && (!gender || p.gender === gender) && (!occasion || p.occasions.includes(occasion as never)) &&
    [p.name.en, p.name.ar, p.top.en, p.heart.en, p.base.en, p.top.ar, p.heart.ar, p.base.ar].join(" ").toLowerCase().includes(q.trim().toLowerCase()));
  const select = (label: string, value: string, set: (v: string) => void, options: Record<string, readonly [string, string]>) => (
    <select aria-label={label} value={value} onChange={(e) => set(e.target.value)}>
      <option value="">{label}</option>
      {Object.entries(options).map(([k, v]) => <option key={k} value={k}>{v[i]}</option>)}
    </select>
  );
  const chip = (k: string, label: string) => <button key={k} className="chip" aria-pressed={gender === k} onClick={() => setGender(k)}>{label}</button>;
  return (
    <div className="full">
      <div className="top">
        <h1>{t("Quiet to bold", "من الهادي للجريء")}</h1>
        <div className="chips" role="group" aria-label={t("Who is it for", "لمين")}>{chip("", t("All", "الكل"))}{Object.entries(GENDERS).map(([k, v]) => chip(k, v[i]))}</div>
        <div className="filters">
          <input type="search" enterKeyHint="search" aria-label={t("Search", "بحث")} value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Name or note: oud, jasmine…", "اسم أو مكوّن: عود، ياسمين…")} />
          {select(t("Any smell", "كل الروائح"), family, setFamily, FAMILIES)}
          {select(t("Any occasion", "كل المناسبات"), occasion, setOccasion, OCCASIONS)}
        </div>
      </div>
      {list.length ? <div className="strips">{list.map((p) => <Strip key={p.slug} p={p} />)}</div> : <div className="top">
        <p>{t("Nothing matches these filters.", "مفيش عطر يطابق الاختيارات دي.")}</p>
        <button className="btn ghost" onClick={() => { setQ(""); setFamily(""); setGender(""); setOccasion(""); }}>{t("Clear filters", "امسح الاختيارات")}</button>
      </div>}
    </div>
  );
}
