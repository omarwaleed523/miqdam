"use client";
import Link from "next/link";
import { useEffect } from "react";
import { useStore } from "@/components/store.tsx";
import { Price, Steps } from "@/components/ui.tsx";
import { STATUS } from "@/lib/status.ts";

export default function View({ code, total, status, payment }: { code: string; total: number; status: string; payment: string }) {
  const { lang, t, clear, ready } = useStore();
  const i = lang === "ar" ? 1 : 0;
  useEffect(() => { if (ready && payment === "paid") clear(); }, [ready, payment]);
  // Tracking fills the number in later, so nobody has to write it down.
  useEffect(() => { try { localStorage.setItem("order", code); } catch {} }, [code]);
  return (
    <div className="narrow">
      <Steps at={2} />
      <h1>{payment === "failed" ? t("Payment did not go through", "لم تتم عملية الدفع") : t("Thank you", "شكراً لك")}</h1>
      <p>{t("Order number", "رقم الطلب")}: <strong dir="ltr">{code}</strong></p>
      <p><Price v={total} /> · {STATUS[status][i]} · {STATUS[payment][i]}</p>
      {payment === "pending" && <p>{t("We are waiting for the payment confirmation. Refresh in a minute.", "ننتظر تأكيد الدفع. حدّث الصفحة بعد دقيقة.")}</p>}
      {payment === "on_delivery" && <p>{t("Next, we call you to confirm. Then it ships and arrives in 2 to 5 working days. Pay cash at the door.", "الخطوة الجاية: نكلمك نأكد الطلب، وبعدها يتشحن ويوصل من يومين لـ 5 أيام عمل. ادفع كاش عند الباب.")}</p>}
      <p className="muted">{t("This number is saved on your phone for tracking.", "الرقم ده محفوظ على موبايلك علشان التتبع.")}</p>
      <Link className="btn" href="/track">{t("Track order", "تتبع الطلب")}</Link>
    </div>
  );
}
