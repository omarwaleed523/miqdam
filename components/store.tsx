"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { describe, parseItems, type Item } from "@/lib/pricing.ts";

export type Lang = "en" | "ar";
type Note = { text: string; before: Item[] };
type Store = { lang: Lang; t: (en: string, ar: string) => string; setLang: (l: Lang) => void;
  cart: Item[]; ready: boolean; add: (...items: Item[]) => void; setQty: (n: number, qty: number) => void; clear: () => void;
  /** What just happened to the cart, shown for a few seconds with a way back. */
  note: Note | null; undo: () => void };
const Ctx = createContext<Store>(null!);
export const useStore = () => useContext(Ctx);
const same = (a: Item, b: Item) => JSON.stringify({ ...a, qty: 0 }) === JSON.stringify({ ...b, qty: 0 });
const sold = (i: Item) => { try { parseItems([i]); return true; } catch { return false; } };

export function StoreProvider({ lang: initial, children }: { lang: Lang; children: React.ReactNode }) {
  const [lang, set] = useState(initial);
  const [cart, setCart] = useState<Item[]>([]);
  const [ready, setReady] = useState(false);
  const [note, setNote] = useState<Note | null>(null);
  useEffect(() => {
    // Perfumes and sizes that are no longer sold drop out of carts saved earlier.
    try { const v = JSON.parse(localStorage.getItem("cart") ?? "[]"); if (Array.isArray(v)) setCart(v.filter(sold)); } catch {}
    setReady(true);
  }, []);
  useEffect(() => { if (ready) try { localStorage.setItem("cart", JSON.stringify(cart)); } catch {} }, [cart, ready]);
  useEffect(() => { if (!note) return; const id = setTimeout(() => setNote(null), 6000); return () => clearTimeout(id); }, [note]);
  const setLang = (l: Lang) => {
    set(l); document.cookie = `lang=${l}; path=/; max-age=31536000; samesite=lax`;
    document.documentElement.lang = l; document.documentElement.dir = l === "ar" ? "rtl" : "ltr";
  };
  const t = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const join = (c: Item[], i: Item) => c.some((x) => same(x, i)) ? c.map((x) => same(x, i) ? { ...x, qty: Math.min(10, x.qty + i.qty) } : x) : [...c, i];
  return <Ctx.Provider value={{
    lang, setLang, t, cart, ready, note,
    add: (...items) => {
      setNote({ before: cart, text: items.length > 1 ? t(`${items.length} bottles added`, `ضفنا ${items.length} زجاجات`) : t(`Added: ${describe(items[0], "en")}`, `ضفنا: ${describe(items[0], "ar")}`) });
      setCart((c) => items.reduce(join, c));
    },
    setQty: (n, qty) => {
      if (qty < 1) setNote({ before: cart, text: t(`Removed: ${describe(cart[n], "en")}`, `شلنا: ${describe(cart[n], "ar")}`) });
      setCart((c) => qty < 1 ? c.filter((_, j) => j !== n) : c.map((x, j) => j === n ? { ...x, qty: Math.min(10, qty) } : x));
    },
    undo: () => { if (note) setCart(note.before); setNote(null); },
    clear: () => { setCart([]); setNote(null); },
  }}>{children}</Ctx.Provider>;
}
