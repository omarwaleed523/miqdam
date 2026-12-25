"use client";
import { useEffect, useRef, useState } from "react";
import { useStore } from "@/components/store.tsx";
import { Price } from "@/components/ui.tsx";
import { STATUS } from "@/lib/status.ts";

export default function Track() {
  const { lang, t } = useStore();
  const [o, setO] = useState<any>(null), code = useRef<HTMLInputElement>(null);
  useEffect(() => { try { if (!code.current!.value) code.current!.value = localStorage.getItem("order") ?? ""; } catch {} }, []);
  const i = lang === "ar" ? 1 : 0;
  return (
    <form className="narrow" onSubmit={async (e) => {
      e.preventDefault();
      const res = await fetch("/api/track", { method: "POST", body: JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))) });
      setO(res.ok ? await res.json() : { missing: true });
    }}>
      <h1>{t("Track your order", "تتبع طلبك")}</h1>
      <label>{t("Order number", "رقم الطلب")}<input ref={code} name="code" required dir="ltr" autoCapitalize="characters" autoCorrect="off" placeholder="MQ-XXXXXXXX" /></label>
      <label>{t("Mobile", "الموبايل")}<input name="phone" required dir="ltr" type="tel" autoComplete="tel" /></label>
      <button className="btn wide">{t("Check", "عرض")}</button>
      {o && (o.missing ? <p className="error" role="alert">{t("No order matches. Check the number, and use the mobile you ordered with.", "مفيش طلب بالبيانات دي. راجع الرقم، واستخدم نفس الموبايل اللي طلبت بيه.")}</p>
        : <p role="status"><strong>{STATUS[o.status][i]}</strong> · {STATUS[o.payment_status][i]} · <Price v={o.total} /></p>)}
    </form>
  );
}
