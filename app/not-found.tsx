"use client";
import Link from "next/link";
import { useStore } from "@/components/store.tsx";

export default function NotFound() {
  const { t } = useStore();
  return <div className="narrow"><h1>{t("This page doesn’t exist", "الصفحة دي مش موجودة")}</h1><p>{t("The link may be old, or typed wrong.", "ممكن اللينك قديم أو مكتوب غلط.")}</p><p className="row"><Link className="btn" href="/shop">{t("See all ten scents", "شوف العطور العشرة")}</Link><Link className="btn ghost" href="/track">{t("Track your order", "تتبع طلبك")}</Link></p></div>;
}
