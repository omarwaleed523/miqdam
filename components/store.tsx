"use client";
import { createContext, useContext, useEffect, useState } from "react";
import type { Item } from "@/lib/pricing.ts";

export type Lang = "en" | "ar";
type Store = { lang: Lang; t: (en: string, ar: string) => string; setLang: (l: Lang) => void;
  cart: Item[]; ready: boolean; add: (i: Item) => void; setQty: (n: number, qty: number) => void; clear: () => void };
const Ctx = createContext<Store>(null!);
export const useStore = () => useContext(Ctx);
const same = (a: Item, b: Item) => JSON.stringify({ ...a, qty: 0 }) === JSON.stringify({ ...b, qty: 0 });

export function StoreProvider({ lang: initial, children }: { lang: Lang; children: React.ReactNode }) {
  const [lang, set] = useState(initial);
  const [cart, setCart] = useState<Item[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try { const v = JSON.parse(localStorage.getItem("cart") ?? "[]"); if (Array.isArray(v)) setCart(v); } catch {}
    setReady(true);
  }, []);
  useEffect(() => { if (ready) try { localStorage.setItem("cart", JSON.stringify(cart)); } catch {} }, [cart, ready]);
  const setLang = (l: Lang) => {
    set(l); document.cookie = `lang=${l}; path=/; max-age=31536000; samesite=lax`;
    document.documentElement.lang = l; document.documentElement.dir = l === "ar" ? "rtl" : "ltr";
  };
  return <Ctx.Provider value={{
    lang, setLang, t: (en, ar) => (lang === "ar" ? ar : en), cart, ready,
    add: (i) => setCart((c) => c.some((x) => same(x, i)) ? c.map((x) => same(x, i) ? { ...x, qty: Math.min(10, x.qty + i.qty) } : x) : [...c, i]),
    setQty: (n, qty) => setCart((c) => qty < 1 ? c.filter((_, j) => j !== n) : c.map((x, j) => j === n ? { ...x, qty: Math.min(10, qty) } : x)),
    clear: () => setCart([]),
  }}>{children}</Ctx.Provider>;
}
