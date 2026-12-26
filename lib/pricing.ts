import { bySlug, FULL, SIZES, SET, TRIO, ZONES, FREE_SHIPPING_FROM, type Size, type Zone } from "./catalog.ts";

export type Item =
  | { kind: "bottle"; slug: string; size: Size; qty: number }
  | { kind: "set"; slugs: string[]; qty: number };

/** Validates untrusted cart input. Prices are never taken from the client. */
export function parseItems(input: unknown): Item[] {
  if (!Array.isArray(input) || input.length === 0 || input.length > 30) throw new Error("cart");
  return input.map((raw): Item => {
    const i = raw as Record<string, unknown>;
    const qty = i?.qty;
    if (typeof qty !== "number" || !Number.isInteger(qty) || qty < 1 || qty > 10) throw new Error("qty");
    const ok = (s: unknown): s is string => typeof s === "string" && !!bySlug(s)?.inStock;
    if (i.kind === "bottle" && ok(i.slug) && typeof i.size === "string" && Object.hasOwn(SIZES, i.size))
      return { kind: "bottle", slug: i.slug, size: i.size as Size, qty };
    if (i.kind === "set" && Array.isArray(i.slugs) && i.slugs.length === SET.count && i.slugs.every(ok))
      return { kind: "set", slugs: i.slugs as string[], qty };
    throw new Error("item");
  });
}

export function quote(items: Item[], zone: Zone) {
  let subtotal = 0, full = 0;
  for (const i of items) {
    subtotal += (i.kind === "set" ? SET.price : SIZES[i.size]) * i.qty;
    if (i.kind === "bottle" && i.size === FULL) full += i.qty;
  }
  const discount = Math.floor(full / TRIO.count) * (TRIO.count * SIZES[FULL] - TRIO.price);
  const net = subtotal - discount;
  const shipping = net >= FREE_SHIPPING_FROM ? 0 : ZONES[zone].fee;
  return { subtotal, discount, shipping, total: net + shipping };
}

export function describe(i: Item, lang: "en" | "ar" = "en") {
  const and = lang === "ar" ? "، " : ", ";
  if (i.kind === "bottle") return `${bySlug(i.slug)?.name[lang] ?? i.slug}${and}${lang === "ar" ? `${parseInt(i.size)} مل` : i.size}`;
  const names = i.slugs.map((s) => bySlug(s)?.name[lang] ?? s).join(and);
  return `${lang === "ar" ? "مجموعة العينات" : "Tester set"} (${names})`;
}
