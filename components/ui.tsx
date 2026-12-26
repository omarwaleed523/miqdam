"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, ViewTransition } from "react";
import { useStore } from "./store.tsx";
import { BRAND, FREE_SHIPPING_FROM, FULL, ML, SIZES, TRIO, type Product } from "@/lib/catalog.ts";

export const Price = ({ v }: { v: number }) => {
  const { lang } = useStore();
  return <span dir={lang === "ar" ? "rtl" : "ltr"} className="price">{v.toLocaleString("en")} {lang === "ar" ? "ج.م" : "EGP"}</span>;
};

/** The name as it is lettered on the printed label. */
export const Logo = () => <svg viewBox="7 -16 4687 968" role="img" aria-label={`${BRAND.name} ${BRAND.ar}`}><path d="M754 -14 762 67 496 611Q496 611 488 628Q479 646 470 670Q462 694 460 716H450L428 645ZM118 627V700H7V690Q8 690 16 690Q23 690 23 690Q50 690 71 674Q92 657 96 627ZM152 643Q152 644 152 645Q152 646 152 648Q152 664 164 678Q175 691 191 691H206V700H145V643ZM174 -14H183L208 59L147 700H87ZM183 -14 484 580 450 716 162 140ZM763 -14 852 700H746L693 143L754 -14ZM822 627H843Q848 657 869 674Q890 690 916 690Q916 690 924 690Q932 690 932 690V700H822ZM741 643H748V700H687V691H702Q719 691 730 678Q741 664 741 648Q741 646 741 645Q741 644 741 643ZM1180 0V700H1087V0ZM1090 627V700H1010V690Q1010 690 1016 690Q1023 690 1023 690Q1049 690 1068 672Q1086 653 1087 627ZM1090 73H1087Q1086 47 1068 28Q1049 10 1023 10Q1023 10 1016 10Q1010 10 1010 10V0H1090ZM1177 627H1180Q1181 653 1200 672Q1218 690 1244 690Q1244 690 1250 690Q1256 690 1257 690V700H1177ZM1177 73V0H1257V10Q1256 10 1250 10Q1244 10 1244 10Q1218 10 1200 28Q1181 47 1180 73ZM1745 714 1742 683Q1773 685 1808 692Q1844 698 1884 710Q1924 721 1970 738Q2016 754 2068 775Q2121 796 2181 821Q2241 846 2306 858Q2372 869 2436 866Q2501 862 2559 841Q2617 820 2661 780L2666 785Q2660 813 2634 845Q2607 877 2562 904Q2516 930 2454 944Q2393 957 2318 948Q2242 940 2155 900Q2106 877 2054 848Q2003 820 1950 792Q1898 764 1846 742Q1795 721 1745 714ZM1754 -14Q1865 -14 1948 31Q2031 76 2078 158Q2124 240 2124 350Q2124 460 2078 542Q2031 624 1948 669Q1864 714 1754 714Q1644 714 1560 669Q1477 624 1430 542Q1384 460 1384 350Q1384 240 1430 158Q1477 76 1560 31Q1644 -14 1754 -14ZM1754 680Q1835 680 1894 639Q1954 598 1986 524Q2019 450 2019 350Q2019 250 1986 176Q1954 102 1894 61Q1835 20 1754 20Q1674 20 1614 61Q1554 102 1522 176Q1489 250 1489 350Q1489 450 1522 524Q1555 598 1615 639Q1675 680 1754 680ZM2599 0Q2710 0 2792 43Q2874 86 2920 165Q2966 244 2966 350Q2966 456 2920 534Q2874 613 2792 656Q2710 700 2599 700H2377L2376 666Q2386 666 2410 666Q2435 666 2467 666Q2499 666 2528 666Q2557 666 2576 666Q2595 666 2595 666Q2676 666 2736 627Q2796 588 2829 517Q2862 446 2862 350Q2862 254 2829 183Q2796 112 2736 73Q2676 34 2595 34Q2595 34 2575 34Q2555 34 2524 34Q2494 34 2462 34Q2429 34 2402 34Q2376 34 2366 34V0ZM2422 0V700H2329V0ZM2332 627V700H2252V690Q2252 690 2258 690Q2265 690 2265 690Q2291 690 2310 672Q2328 653 2329 627ZM2332 73H2329Q2329 47 2310 28Q2291 10 2265 10Q2265 10 2259 10Q2253 10 2253 10L2252 0H2332ZM3387 -16 3694 694H3577L3354 112ZM3172 627Q3165 647 3170 661Q3175 675 3186 682Q3198 690 3210 690H3219V700H3014V690Q3014 690 3018 690Q3023 690 3023 690Q3046 690 3070 676Q3095 661 3111 627ZM3387 -16 3395 71 3145 697H3080L3337 96Q3338 94 3344 80Q3351 67 3358 48Q3366 29 3372 11Q3378 -7 3378 -16ZM3516 439V473H3210V439ZM3551 627H3664Q3680 661 3704 676Q3729 690 3752 690Q3752 690 3756 690Q3760 690 3760 690V700H3504V690H3513Q3533 690 3548 674Q3563 657 3551 627ZM4516 -14 4524 67 4258 611Q4258 611 4250 628Q4241 646 4232 670Q4224 694 4222 716H4212L4190 645ZM3880 627V700H3769V690Q3770 690 3778 690Q3785 690 3785 690Q3812 690 3833 674Q3854 657 3858 627ZM3914 643Q3914 644 3914 645Q3914 646 3914 648Q3914 664 3926 678Q3937 691 3953 691H3968V700H3907V643ZM3936 -14H3945L3970 59L3909 700H3849ZM3945 -14 4246 580 4212 716 3924 140ZM4525 -14 4614 700H4508L4455 143L4516 -14ZM4584 627H4605Q4610 657 4631 674Q4652 690 4678 690Q4678 690 4686 690Q4694 690 4694 690V700H4584ZM4503 643H4510V700H4449V691H4464Q4481 691 4492 678Q4503 664 4503 648Q4503 646 4503 645Q4503 644 4503 643Z" /></svg>;

/** A boldness from 1 to 10, always drawn as the same coin. */
export const Coin = ({ n }: { n: number }) => { const { t } = useStore(); return <span className="coin" role="img" aria-label={t(`Boldness ${n} of 10`, `الجرأة ${n} من 10`)}>{n}</span>; };

/** Pictures in public/b by boldness: s = in the room, t = the same but small, w = wide, c = the label up close.
    `fly`: the bottle travels between a card and its own page. */
export function Shot({ p, fly, ...img }: { p: Product; fly?: boolean } & React.ComponentProps<"img">) {
  const { t } = useStore(), pic = <img src={`/b/s${p.bold}.webp`} alt={t(`${p.name.en} perfume bottle`, `زجاجة عطر ${p.name.ar}`)} width={1080} height={1350} {...img} />;
  return fly ? <ViewTransition name={`b-${p.slug}`} share="fly" default="none">{pic}</ViewTransition> : pic;
}

/** A picture that has a tall version for phones and a wide one for large screens. */
export const Scene = ({ tall, wide, ...img }: { tall: string; wide: string } & React.ComponentProps<"img">) =>
  <picture><source media="(min-width:900px)" srcSet={`/b/${wide}.webp`} /><img src={`/b/${tall}.webp`} alt="" width={1080} height={1350} {...img} /></picture>;

/** One perfume: picture, name, first notes, price, add. */
export function Card({ p, still, as: H = "h3" }: { p: Product; still?: boolean; as?: "h2" | "h3" }) {
  const { lang, t, add } = useStore();
  return (
    <article className="card">
      <Link href={`/product/${p.slug}`}>
        <Shot p={p} fly={!still} src={`/b/t${p.bold}.webp`} alt="" width={540} height={675} loading="lazy" />
        <Coin n={p.bold} /><H>{p.name[lang]}</H><p>{p.top[lang]}</p>{p.like && <p>{t("Inspired by", "مستوحى من")} {p.like}</p>}
      </Link>
      <div className="buy"><Price v={SIZES[FULL]} />
        <button className="btn ghost small" disabled={!p.inStock} aria-label={t(`Add ${p.name.en}, ${ML}ml`, `أضف ${p.name.ar}، ${ML} مل`)} onClick={() => add({ kind: "bottle", slug: p.slug, size: FULL, qty: 1 })}>{p.inStock ? t("Add", "أضف") : t("Sold out", "نفد")}</button></div>
    </article>
  );
}

/** Small picture of a perfume, for lists. */
export const Thumb = ({ p }: { p: Product }) => <img className="thumb" src={`/b/t${p.bold}.webp`} alt="" width={64} height={80} loading="lazy" />;

const LINKS = [["/shop", "All ten scents", "العطور العشرة"], ["/quiz", "Find your number", "اعرف رقمك"], ["/build", "Pick a set", "كوّن مجموعتك"], ["/track", "Track your order", "تتبع طلبك"], ["/policies", "Delivery & returns", "التوصيل والاسترجاع"]];

export function Header() {
  const { lang, setLang, t, cart } = useStore();
  const n = cart.reduce((s, i) => s + i.qty, 0), menu = useRef<HTMLDialogElement>(null), path = usePathname();
  useEffect(() => menu.current?.close(), [path]);
  const i = lang === "ar" ? 2 : 1, other = lang === "en" ? "ar" : "en", here = (href: string) => (path === href ? "page" : undefined);
  return (
    <header className="header">
      <div className="ends-side">
        <a className="skip" href="#main">{t("Skip to content", "انتقل للمحتوى")}</a>
        <button className="icon burger" aria-label={t("Menu", "القائمة")} onClick={() => menu.current!.showModal()}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8h18M3 16h18" /></svg></button>
        <nav aria-label={t("Main", "الرئيسية")}>{LINKS.slice(0, 3).map((l) => <Link key={l[0]} href={l[0]} aria-current={here(l[0])}>{l[i]}</Link>)}</nav>
      </div>
      <Link href="/" className="logo"><Logo /></Link>
      <div className="ends-side">
        <button className="icon" lang={other} onClick={() => setLang(other)} aria-label={lang === "en" ? "العربية" : "English"}>{lang === "en" ? "عربي" : "EN"}</button>
        <Link className="icon" href="/cart" aria-label={t(`Cart, ${n} items`, `السلة، ${n} منتج`)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l1 13H4zM8.500 8V6.500a3.500 3.500 0 0 1 7 0V8" /></svg>{n > 0 && <b key={n}>{n}</b>}</Link>
      </div>
      <dialog ref={menu} className="menu" aria-label={t("Menu", "القائمة")} onClick={(e) => { if ((e.target as HTMLElement).closest("a")) menu.current!.close(); }}>
        <button className="icon" aria-label={t("Close", "إغلاق")} onClick={() => menu.current!.close()}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg></button>
        <nav>{LINKS.map((l) => <Link key={l[0]} href={l[0]} aria-current={here(l[0])}>{l[i]}</Link>)}</nav>
      </dialog>
    </header>
  );
}

/** What just changed in the cart, with a way to take it back. */
export function Toast() {
  const { t, note, undo } = useStore(), path = usePathname();
  return <div role="status">{note && <div className="toast" key={note.text}><span>{note.text}</span>
    <button onClick={undo}>{t("Undo", "تراجع")}</button>{path !== "/cart" && <Link href="/cart">{t("View cart", "عرض السلة")}</Link>}</div>}</div>;
}

/** Where the customer is between the cart and a placed order. */
export function Steps({ at }: { at: 0 | 1 | 2 }) {
  const { t } = useStore();
  return <ol className="progress" aria-label={t("Order steps", "خطوات الطلب")}>{[t("Cart", "السلة"), t("Your details", "بياناتك"), t("Done", "تم")].map((s, n) =>
    <li key={s} aria-current={n === at ? "step" : undefined} data-past={n < at}>{s}</li>)}</ol>;
}

export function Footer() {
  const { lang, t } = useStore();
  return (
    <footer>
      <p>{t("Free delivery over", "توصيل مجاني فوق")} <Price v={FREE_SHIPPING_FROM} />. {t(`Any three ${ML}ml bottles for`, `أي 3 زجاجات ${ML} مل بـ`)} <Price v={TRIO.price} />.</p>
      <div className="row">{LINKS.map((l) => <Link key={l[0]} href={l[0]}>{l[lang === "ar" ? 2 : 1]}</Link>)}</div>
      <Logo />
    </footer>
  );
}
