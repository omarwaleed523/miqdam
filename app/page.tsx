"use client";
import Link from "next/link";
import type { CSSProperties } from "react";
import { useStore } from "@/components/store.tsx";
import { Price } from "@/components/ui.tsx";
import { Hero } from "@/components/hero.tsx";
import { Flask } from "@/components/spin.tsx";
import { Faq } from "@/components/faq.tsx";
import { boldVars } from "@/lib/bold.ts";
import { PRODUCTS, SET, SIZES, TRIO } from "@/lib/catalog.ts";

export default function Home() {
  const { lang, t } = useStore();
  const lines = lang === "ar" ? ["هيفتكروا", "ريحتك", "قبل", "اسمك"] : ["They'll", "remember", "your scent", "before", "your name"];
  const parts = [
    [t("A wooden cap", "غطا خشب"), t("Warm in the hand, and the first thing you touch.", "دافي في إيدك، وأول حاجة تلمسها.")],
    [t("Colour you can read", "لون بيتكلم"), t("The bolder the scent, the deeper the gold.", "كل ما العطر يبقى أجرأ، الدهبي يغمق.")],
    [t("A block of glass", "كتلة إزاز"), t("A thick, clear base, so it stands its ground.", "قاعدة تقيلة وشفافة. ثابت في مكانه.")],
  ];
  return (
    <div className="full">
      <Hero />
      <section className="vow"><h2>{lines.map((l, i) => <span key={i}>{l} </span>)}</h2></section>

      <section className="close" style={boldVars(8)}>
        <div className="pin">
          <div className="lens"><Flask p={PRODUCTS[7]} sharp /></div>
          {parts.map(([h, b], i) => <div className="note" key={i} style={{ "--i": i } as CSSProperties}><h2>{h}</h2><p>{b}</p></div>)}
        </div>
      </section>

      <section className="ladder" aria-labelledby="ladder">
        <h2 id="ladder">{t("Ten scents. Ten volumes.", "عشرة عطور. عشر درجات.")}</h2>
        <p>{t("One is a whisper. Ten is the room turning around.", "واحد همسة. وعشرة، المكان كله يلف يبص.")}</p>
        <ol>{PRODUCTS.map((p) => (
          <li key={p.slug} style={boldVars(p.bold)}><Link href={`/product/${p.slug}`}><span className="name">{p.name[lang]}</span><b>{p.bold}</b></Link></li>
        ))}</ol>
        <Link className="btn" href="/quiz">{t("Find your number", "اعرف رقمك")}</Link>
      </section>

      <section className="offer">
        <img src="/b/trio.webp" alt={t("Three bottles, one a step ahead of the others", "ثلاث زجاجات، واحدة منها خطوة قدّام")} width={1080} height={1200} loading="lazy" />
        <div>
          <h2>{t("Pick three", "اختار تلاتة")}</h2>
          <p className="deal"><strong><Price v={TRIO.price} /></strong> <s><Price v={TRIO.count * SIZES["50ml"]} /></s></p>
          <p>{t("One for work, one for the night, one for the day you need all of it. Any three 50ml bottles, delivered free.", "واحد للشغل، واحد لليل، وواحد لليوم اللي محتاج فيه كل حاجة. أي 3 زجاجات 50 مل، والتوصيل علينا.")}</p>
          <Link className="btn" href="/build">{t("Build my three", "كوّن التلاتة")}</Link>
        </div>
      </section>
      <section className="offer grey">
        <img src="/b/vials.webp" alt={t("Five small testers in a row", "خمس عينات صغيرة جنب بعض")} width={1200} height={1000} loading="lazy" />
        <div>
          <h2>{t("Or test five first", "أو جرّب خمسة الأول")}</h2>
          <p className="deal"><strong><Price v={SET.price} /></strong></p>
          <p>{t(`Not sure how bold you are? ${SET.count} testers of ${SET.ml}ml. Wear each one for a day, then decide.`, `مش عارف جرأتك كام؟ ${SET.count} عينات، كل واحدة ${SET.ml} مل. البس كل واحد يوم، وبعدين قرر.`)}</p>
          <Link className="btn dark" href="/build?set=testers">{t("Choose my five", "اختار الخمسة")}</Link>
        </div>
      </section>

      <Faq />
    </div>
  );
}
