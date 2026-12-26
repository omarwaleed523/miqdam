import type { Metadata, Viewport } from "next";
import { Fustat } from "next/font/google";
import { cookies, headers } from "next/headers";
import { StoreProvider } from "@/components/store.tsx";
import { Header, Footer, Toast } from "@/components/ui.tsx";
import { BRAND } from "@/lib/catalog.ts";
import "./globals.css";

// One typeface for both languages, named after the first Cairo.
const font = Fustat({ subsets: ["arabic", "latin"], variable: "--font" });

const site = process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) || "http://localhost:3000";
export const viewport: Viewport = { viewportFit: "cover", themeColor: "#000000", colorScheme: "dark" };
export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: `${BRAND.name} ${BRAND.ar} | How bold are you today?`, template: `%s | ${BRAND.name}` },
  description: "Ten perfumes, numbered from quiet to bold. Find your number and pay when it reaches your door, anywhere in Egypt.",
  openGraph: { siteName: BRAND.name, images: [{ url: "/b/og.jpg", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image" },
};

export default async function Layout({ children }: { children: React.ReactNode }) {
  const saved = (await cookies()).get("lang")?.value;
  const lang = saved === "ar" || (saved !== "en" && (await headers()).get("accept-language")?.startsWith("ar")) ? "ar" : "en";
  return (
    <html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} className={font.variable}>
      <body><StoreProvider lang={lang}><Header /><Toast /><main id="main">{children}</main><Footer /></StoreProvider></body>
    </html>
  );
}
