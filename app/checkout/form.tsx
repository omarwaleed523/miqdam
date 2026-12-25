"use client";
import { useState } from "react";
import { useStore } from "@/components/store.tsx";
import { Price, Steps } from "@/components/ui.tsx";
import { describe, quote } from "@/lib/pricing.ts";
import { ZONES, type Zone } from "@/lib/catalog.ts";

const ERRORS: Record<string, [string, string]> = {
  name: ["Enter your full name.", "اكتب اسمك كاملاً."],
  phone: ["Enter an 11-digit Egyptian mobile number (01…).", "اكتب رقم موبايل مصري من ١١ رقم."],
  address: ["Enter your city and full address.", "اكتب المدينة والعنوان كاملاً."],
  instapay: ["Enter the InstaPay transfer reference.", "اكتب رقم عملية التحويل."],
  cart: ["Something in your cart is no longer available.", "أحد المنتجات لم يعد متاحاً."],
  too_many: ["Too many unpaid orders from this number. Try later.", "طلبات كثيرة من هذا الرقم. حاول لاحقاً."],
  payment: ["Card payment could not start. Choose another method.", "تعذر بدء الدفع. اختر طريقة أخرى."],
  other: ["Something went wrong. Please try again.", "حدث خطأ. حاول مرة أخرى."],
};

/** Which box an error belongs to. The others keep what was typed. */
const BOX: Record<string, string> = { name: "name", phone: "phone", address: "address", instapay: "instapayRef" };

export default function Form({ instapay, paymob, open }: { instapay: string; paymob: boolean; open: boolean }) {
  const { lang, t, cart, ready, clear } = useStore();
  const [zone, setZone] = useState<Zone>("cairo"), [method, setMethod] = useState("cod");
  const [error, setError] = useState(""), [busy, setBusy] = useState(false);
  if (!ready) return null;
  if (!open) return <p>{t("Ordering is not open yet.", "الطلب غير متاح حالياً.")}</p>;
  if (!cart.length) return <p>{t("Your cart is empty.", "السلة فارغة.")}</p>;
  const q = quote(cart, zone);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError("");
    const form = e.currentTarget, fields = Object.fromEntries(new FormData(form));
    try {
      const res = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...fields, zone, method, items: cart }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      // Keep the cart for card payments until the gateway confirms.
      if (method !== "paymob") clear();
      location.assign(data.redirect);
    } catch (err) { const code = (err as Error).message; setError(code); setBusy(false); (form.elements.namedItem(BOX[code]) as HTMLElement | null)?.focus(); }
  }
  const methods = [["cod", t("Cash on delivery", "الدفع عند الاستلام")], ...(instapay ? [["instapay", "InstaPay"]] : []), ...(paymob ? [["paymob", t("Card / wallet (Paymob)", "بطاقة أو محفظة (Paymob)")]] : [])];
  const message = error && (ERRORS[error] ?? ERRORS.other)[lang === "ar" ? 1 : 0];
  const box = (name: string, label: string, props: React.InputHTMLAttributes<HTMLInputElement>) => {
    const bad = BOX[error] === name;
    return <label>{label}<input name={name} aria-invalid={bad || undefined} aria-describedby={bad ? "wrong" : undefined} onInput={() => bad && setError("")} {...props} />
      {bad && <span className="error" id="wrong" role="alert">{message}</span>}</label>;
  };
  return (
    <form className="narrow" onSubmit={submit}>
      <Steps at={1} />
      <h1>{t("Checkout", "إتمام الطلب")}</h1>
      {box("name", t("Full name", "الاسم بالكامل"), { required: true, minLength: 3, autoComplete: "name" })}
      {box("phone", t("Mobile", "الموبايل"), { required: true, type: "tel", autoComplete: "tel", dir: "ltr", placeholder: "01012345678" })}
      <label>{t("Email (optional)", "البريد (اختياري)")}<input name="email" type="email" autoComplete="email" dir="ltr" /></label>
      <label>{t("Delivery area", "منطقة التوصيل")}<select value={zone} onChange={(e) => setZone(e.target.value as Zone)}>{Object.entries(ZONES).map(([k, z]) => <option key={k} value={k}>{z[lang]}</option>)}</select></label>
      <label>{t("City / district", "المدينة / الحي")}<input name="city" required autoComplete="address-level2" /></label>
      {box("address", t("Street, building, apartment", "الشارع، العمارة، الشقة"), { required: true, minLength: 8, autoComplete: "street-address" })}
      <label>{t("Notes (optional)", "ملاحظات (اختياري)")}<textarea name="notes" rows={2} /></label>
      <fieldset><legend>{t("Payment", "الدفع")}</legend>
        {methods.map(([k, label]) => <label key={k} className="radio"><input type="radio" checked={method === k} onChange={() => setMethod(k)} />{label}</label>)}
        {method === "instapay" && <>
          <p>{t("Transfer", "حوّل")} <strong><Price v={q.total} /></strong> {t("to", "إلى")} <strong dir="ltr">{instapay}</strong>. {t("Then enter the reference number. We confirm it before shipping.", "ثم اكتب رقم العملية. نراجعه قبل الشحن.")}</p>
          {box("instapayRef", t("Transfer reference", "رقم العملية"), { required: true, minLength: 4, dir: "ltr", autoCorrect: "off" })}
        </>}
      </fieldset>
      {cart.map((i, n) => <div className="line" key={n}><span>{i.qty} × {describe(i, lang)}</span></div>)}
      {q.discount > 0 && <div className="line"><span>{t("Discount", "الخصم")}</span><span>− <Price v={q.discount} /></span></div>}
      <div className="line"><span>{t("Delivery", "التوصيل")}</span><Price v={q.shipping} /></div>
      <div className="line total"><span>{t("Total", "الإجمالي")}</span><Price v={q.total} /></div>
      {error && !BOX[error] && <p className="error" role="alert">{message}</p>}
      <button className="btn wide" disabled={busy}>{busy ? t("Placing order…", "جاري التأكيد…") : <>{t("Place order", "أكّد الطلب")} <Price v={q.total} /></>}</button>
    </form>
  );
}
