"use client";
import Link from "next/link";
import { useStore } from "@/components/store.tsx";
import { Card, Price, Scene } from "@/components/ui.tsx";
import { Hero } from "@/components/hero.tsx";
import { Open } from "@/components/open.tsx";
import { Faq } from "@/components/faq.tsx";
import { BOLDEST, FREE_SHIPPING_FROM, FULL, ML, SET, SIZES, TRIO } from "@/lib/catalog.ts";

export default function Home() {
  const { t } = useStore();
  return (
    <div className="full">
      <Hero />
      <ul className="promises">
        <li><strong>{t("Pay at your door", "الدفع عند الباب")}</strong>{t("Cash, no card", "كاش، من غير كارت")}</li>
        <li><strong>{t("2 to 5 days", "من يومين لـ 5")}</strong>{t("Anywhere in Egypt", "في أي مكان في مصر")}</li>
        <li><strong>{t("Free delivery", "توصيل مجاني")}</strong>{t("Over", "فوق")} <Price v={FREE_SHIPPING_FROM} /></li>
      </ul>

      <Open />

      <section className="lineup">
        <div className="wrap">
          <h2>{t("Ten scents, from bold to quiet", "عشرة عطور، من الجريء للهادي")}</h2>
          <p className="muted">{t("Ten walks in before you. One stays close to your skin.", "رقم عشرة يدخل قبلك. رقم واحد يفضل قريب منك.")}</p>
          <Link className="more" href="/shop">{t("See all ten", "شوف العشرة")}</Link>
        </div>
        <div className="shelf">{BOLDEST.map((p) => <Card key={p.slug} p={p} />)}</div>
      </section>

      <section className="doorway">
        <Scene tall="door" wide="wdoor" className="lit" loading="lazy" />
        <h2>{t("Not sure how bold you are?", "مش عارف جرأتك كام؟")}</h2>
        <p>{t("Five quick questions, and you get your number.", "خمس أسئلة سريعة، وتعرف رقمك.")}</p>
        <Link className="btn" href="/quiz">{t("Find your number", "اعرف رقمك")}</Link>
      </section>

      <div className="offers">
        <section className="offer">
          <img className="lit" src="/b/trio.webp" alt={t("Three bottles, one a step ahead of the others", "ثلاث زجاجات، واحدة منها خطوة قدّام")} width={1080} height={1350} loading="lazy" />
          <div>
            <h2>{t("Pick any three", "اختار أي تلاتة")}</h2>
            <p className="deal"><strong><Price v={TRIO.price} /></strong> <s><Price v={TRIO.count * SIZES[FULL]} /></s></p>
            <p className="muted">{t(`One for work, one for the night, one for the day you need all of it. ${ML}ml each, delivered free.`, `واحد للشغل، واحد لليل، وواحد لليوم اللي محتاج فيه كل حاجة. ${ML} مل لكل واحد، والتوصيل علينا.`)}</p>
            <Link className="btn" href="/build">{t("Build my three", "كوّن التلاتة")}</Link>
          </div>
        </section>
        <section className="offer">
          <img className="lit" src="/b/vials.webp" alt={t("Five small testers in a row", "خمس عينات صغيرة جنب بعض")} width={1080} height={1350} loading="lazy" />
          <div>
            <h2>{t("Or try five first", "أو جرّب خمسة الأول")}</h2>
            <p className="deal"><strong><Price v={SET.price} /></strong></p>
            <p className="muted">{t(`${SET.count} testers of ${SET.ml}ml. Wear each one for a day, then decide.`, `${SET.count} عينات، كل واحدة ${SET.ml} مل. البس كل واحد يوم، وبعدين قرر.`)}</p>
            <Link className="btn ghost" href="/build?set=testers">{t("Choose my five", "اختار الخمسة")}</Link>
          </div>
        </section>
      </div>

      <Faq />
    </div>
  );
}
