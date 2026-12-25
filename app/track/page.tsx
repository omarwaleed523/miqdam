"use client";
import { useState } from "react";
import { useStore } from "@/components/store.tsx";
import { Price } from "@/components/ui.tsx";
import { STATUS } from "@/lib/status.ts";

export default function Track() {
  const { lang, t } = useStore();
  const [o, setO] = useState<any>(null);
  const i = lang === "ar" ? 1 : 0;
  return (
    <form className="narrow" onSubmit={async (e) => {
      e.preventDefault();
      const res = await fetch("/api/track", { method: "POST", body: JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))) });
      setO(res.ok ? await res.json() : { missing: true });
    }}>
      <h1>{t("Track your order", "تتبع طلبك")}</h1>
      <label>{t("Order number", "رقم الطلب")}<input name="code" required dir="ltr" autoCapitalize="characters" autoCorrect="off" placeholder="MQ-XXXXXXXX" /></label>
      <label>{t("Mobile", "الموبايل")}<input name="phone" required dir="ltr" type="tel" autoComplete="tel" /></label>
      <button className="btn wide">{t("Check", "عرض")}</button>
      {o && (o.missing ? <p className="error">{t("No order matches.", "لا يوجد طلب مطابق.")}</p>
        : <p role="status"><strong>{STATUS[o.status][i]}</strong> · {STATUS[o.payment_status][i]} · <Price v={o.total} /></p>)}
    </form>
  );
}
