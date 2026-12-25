"use client";
import { useStore } from "./store.tsx";
import { Price } from "./ui.tsx";
import { FREE_SHIPPING_FROM, ZONES } from "@/lib/catalog.ts";

/** How ordering works, and the questions people ask before they pay. Also the whole delivery & returns page. */
export function Faq({ as: H = "h2" }: { as?: "h1" | "h2" }) {
  const { lang, t } = useStore();
  const steps = [
    [t("You order", "تطلب"), t("Name, mobile, address. No account and no card.", "الاسم والموبايل والعنوان. من غير حساب ومن غير كارت.")],
    [t("We call", "نكلمك"), t("A quick call to confirm before anything ships.", "مكالمة سريعة نأكد فيها قبل الشحن.")],
    [t("You pay at the door", "تدفع عند الباب"), t("Cash, when the box is in front of you.", "كاش، والعلبة قدامك.")],
  ];
  const qa: [string, React.ReactNode][] = [
    [t("How much is delivery?", "التوصيل بكام؟"), <ul key="d">{Object.values(ZONES).map((z) => <li key={z.en}>{z[lang]}: <Price v={z.fee} /></li>)}<li>{t("Free over", "مجاني فوق")} <Price v={FREE_SHIPPING_FROM} /></li></ul>],
    [t("When does it arrive?", "يوصل إمتى؟"), t("In 2 to 5 working days, anywhere in Egypt.", "من يومين لـ 5 أيام عمل، في أي مكان في مصر.")],
    [t("What if I don’t like it?", "لو معجبنيش؟"), t("Return it unopened within 14 days. If it arrives broken or wrong, we replace it for free. If you're unsure, start with the testers.", "رجّعه من غير ما يتفتح خلال 14 يوم. لو وصل مكسور أو غلط، نبدله مجاناً. ولو مش متأكد، ابدأ بالعينات.")],
    [t("What does the number mean?", "الرقم معناه إيه؟"), t("How bold the scent is. 1 stays close to your skin, 10 introduces you to the room.", "جرأة العطر. 1 يفضل قريب منك، و10 يعرّف المكان عليك.")],
  ];
  return (
    <section className="faq">
      <H>{H === "h1" ? t("Delivery & returns", "التوصيل والاسترجاع") : t("Easy to order", "الطلب سهل")}</H>
      <ol className="steps">{steps.map(([h, b]) => <li key={h}><h3>{h}</h3><p>{b}</p></li>)}</ol>
      {qa.map(([q, a]) => <details key={q}><summary>{q}</summary><div>{a}</div></details>)}
    </section>
  );
}
