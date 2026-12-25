"use client";
import Link from "next/link";
import { useEffect } from "react";
import { useStore } from "@/components/store.tsx";
import { Price } from "@/components/ui.tsx";
import { STATUS } from "@/lib/status.ts";

export default function View({ code, total, status, payment }: { code: string; total: number; status: string; payment: string }) {
  const { lang, t, clear, ready } = useStore();
  const i = lang === "ar" ? 1 : 0;
  useEffect(() => { if (ready && payment === "paid") clear(); }, [ready, payment]);
  return (
    <div className="narrow">
      <h1>{payment === "failed" ? t("Payment did not go through", "لم تتم عملية الدفع") : t("Thank you", "شكراً لك")}</h1>
      <p>{t("Order number", "رقم الطلب")}: <strong dir="ltr">{code}</strong></p>
      <p><Price v={total} /> · {STATUS[status][i]} · {STATUS[payment][i]}</p>
      {payment === "pending" && <p>{t("We are waiting for the payment confirmation. Refresh in a minute.", "ننتظر تأكيد الدفع. حدّث الصفحة بعد دقيقة.")}</p>}
      <Link className="btn" href="/track">{t("Track order", "تتبع الطلب")}</Link>
    </div>
  );
}
