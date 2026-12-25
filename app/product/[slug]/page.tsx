import { notFound } from "next/navigation";
import { PRODUCTS, bySlug } from "@/lib/catalog.ts";
import View from "./view.tsx";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const p = bySlug((await params).slug);
  return { title: p?.name.en, description: p?.story.en };
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!PRODUCTS.some((p) => p.slug === slug)) notFound();
  return <View key={slug} slug={slug} />;
}
