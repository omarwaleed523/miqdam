"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { useStore } from "@/components/store.tsx";
import { Inked, Price, Strip, useFit } from "@/components/ui.tsx";
import { Flask } from "@/components/spin.tsx";
import { boldVars, score } from "@/lib/bold.ts";
import { PRODUCTS, SIZES, type Product } from "@/lib/catalog.ts";

type L = [en: string, ar: string];
// Four scenes, each answered from quietest to boldest.
const SCENES: { q: L; a: L[] }[] = [
  { q: ["You walk into a wedding.", "دخلت فرح."], a: [["Find my table", "أدوّر على ترابيزتي"], ["Say hi to people I know", "أسلّم على اللي أعرفهم"], ["Straight to the dance floor", "على الرقص على طول"], ["The DJ says my name", "الـ DJ بيقول اسمي"]] },
  { q: ["Someone cuts the queue.", "حد دخل قبلك في الطابور."], a: [["Let it go", "أسيبه"], ["Give him the look", "أبص له البصة"], ["\"Excuse me, there's a line\"", "\"لو سمحت، في طابور\""], ["The whole queue is with me now", "الطابور كله بقى معايا"]] },
  { q: ["Group photo.", "صورة جماعية."], a: [["I'll take it", "أنا اللي هصوّر"], ["Somewhere at the edge", "على الطرف كده"], ["In the middle", "في النص"], ["It was my idea", "أنا صاحب الفكرة أصلاً"]] },
  { q: ["The bill arrives.", "الحساب وصل."], a: [["Split it", "كل واحد على حسابه"], ["Offer once", "أعزم مرة"], ["Fight for it", "أتخانق عليه"], ["I paid an hour ago", "دفعته من ساعة"]] },
];
const WHO: [string, L][] = [["women", ["Her", "ليها"]], ["men", ["Him", "ليه"]], ["", ["Anyone", "أي حد"]]];

export default function Quiz() {
  const { lang, t, add } = useStore();
  const [ans, setAns] = useState<number[]>([]), [who, setWho] = useState<string | null>(null), [done, setDone] = useState(false), [shared, setShared] = useState(false);
  const i = lang === "ar" ? 1 : 0, scene = SCENES[ans.length], n = ans.length ? score(ans) : 1;
  const stage = useRef<HTMLDivElement>(null);
  if (who === null) return (
    <div className="full quiz stage" style={boldVars(ans.length ? Math.min(9, n) : 4)}>
      <i className="gong" />
      <div className="ask-box" key={ans.length}>
        <progress value={ans.length + 1} max={SCENES.length + 1} aria-label={t("Question", "السؤال")} />
        <h1>{scene ? scene.q[i] : t("Who will wear it?", "مين هيلبسه؟")}</h1>
        {scene ? scene.a.map((a, x) => <button key={a[0]} className="answer" style={{ fontWeight: 200 + x * 230 }} onClick={() => { setAns([...ans, x + 1]); scrollTo(0, 0); }}>{a[i]}</button>)
          : WHO.map(([k, a]) => <button key={k} className="answer" onClick={() => { setWho(k); scrollTo(0, 0); }}>{a[i]}</button>)}
        {ans.length > 0 && <button className="link" onClick={() => setAns(ans.slice(0, -1))}>{t("Back", "رجوع")}</button>}
      </div>
    </div>
  );
  // The nearest number they can wear; on a tie the bolder one wins.
  const fits = PRODUCTS.filter((p) => p.inStock && (!who || p.gender === who || p.gender === "unisex")).sort((a, b) => Math.abs(a.bold - n) - Math.abs(b.bold - n) || b.bold - a.bold);
  const p = fits[0];
  if (!p) return <div className="top"><h1>{t("Nothing in stock right now", "مفيش عطور متاحة دلوقتي")}</h1></div>;
  const text = t(`I'm ${n} out of 10 on the MIQDAM scale. What's your number?`, `جرأتي ${n} من 10 على مقياس مقدام. وإنت كام؟`);
  async function share() {
    const url = `${location.origin}/quiz`;
    try { if (navigator.share) await navigator.share({ text, url }); else { await navigator.clipboard.writeText(`${text} ${url}`); setShared(true); } } catch {} // closing the share sheet throws
  }
  return (
    <div className="full">
      <Result p={p} n={n} stage={stage} />
      <div className="top">
        <h1>{t(`You're a ${n}.`, `جرأتك ${n} من 10`)}</h1>
        <p className="story">{t("Your scent is", "عطرك")} {p.name[lang]}. {p.story[lang]}</p>
        <div className="row">
          <button className="btn grow" onClick={() => { add({ kind: "bottle", slug: p.slug, size: "50ml", qty: 1 }); setDone(true); }}>{done ? t("Added", "تمت الإضافة") : <>{t("Add 50ml", "أضف 50 مل")} <Price v={SIZES["50ml"]} /></>}</button>
          {done ? <Link className="btn ghost" href="/cart">{t("Cart", "السلة")}</Link> : <button className="btn ghost" onClick={share}>{shared ? t("Link copied", "اتنسخ اللينك") : t("Dare a friend", "اتحدى صاحبك")}</button>}
        </div>
        <button className="link" onClick={() => { setAns([]); setWho(null); setDone(false); }}>{t("Start again", "ابدأ من جديد")}</button>
      </div>
      <h2 className="top">{t("Also close to you", "قريبين منك كمان")}</h2>
      <div className="strips">{fits.slice(1, 3).map((x) => <Strip key={x.slug} p={x} />)}</div>
    </div>
  );
}

function Result({ p, n, stage }: { p: Product; n: number; stage: React.RefObject<HTMLDivElement | null> }) {
  const { lang } = useStore();
  useFit(stage, () => p.bold, [p, lang]);
  return <div className="stage lit result" ref={stage} style={boldVars(p.bold)} data-n={n}><Inked><p className="name">{p.name[lang]}</p></Inked><Flask p={p} sharp /></div>;
}
