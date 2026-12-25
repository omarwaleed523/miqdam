import { notFound } from "next/navigation";
import { db } from "@/lib/db.ts";
import { safeEqual } from "@/lib/auth.ts";
import View from "./view.tsx";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false } };

export default async function Page({ params, searchParams }: { params: Promise<{ code: string }>; searchParams: Promise<{ k?: string }> }) {
  const [{ code }, { k }] = await Promise.all([params, searchParams]);
  const [o] = await db("select code,total,method,status,payment_status,access_key from orders where code=$1", [code]);
  if (!o || typeof k !== "string" || !safeEqual(k, o.access_key)) notFound();
  return <View code={o.code} total={o.total} status={o.status} payment={o.payment_status} />;
}
