import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { Instrument_Sans, IBM_Plex_Sans_Arabic } from "next/font/google";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { getProducts } from "@/lib/catalog";
import { toCard } from "@/lib/card";
import type { Locale } from "@/lib/types";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ScrollBackground from "@/components/ScrollBackground";
import SmoothScroll from "@/components/SmoothScroll";
import Intro from "@/components/Intro";
import CheckoutDone from "@/components/CheckoutDone";
import "../globals.css";

const latin = Instrument_Sans({ subsets: ["latin"], variable: "--font-latin" });
const arabic = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "500", "600"], variable: "--font-arabic" });

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    title: { default: t("title"), template: `%s · ${t("title")}` },
    description: t("description"),
    robots: { index: false, follow: false }, // demo must not be indexed
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  // Small, localized index for the live search in the header.
  const searchIndex = (await getProducts()).map((p) => ({
    ...toCard(p, locale as Locale),
    titles: Object.values(p.title),
  }));

  // The CSP only allows scripts that carry this request's nonce.
  const nonce = (await headers()).get("x-nonce") ?? undefined;

  return (
    // suppressHydrationWarning: /intro.js may add a class to <html> before React hydrates.
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"} className={`${latin.variable} ${arabic.variable}`} suppressHydrationWarning>
      <head>
        {/* Blocking on purpose: decides before the first paint whether to show the opening curtain. */}
        {/* eslint-disable-next-line @next/next/no-sync-scripts */}
        <script src="/intro.js" nonce={nonce} />
      </head>
      <body className="antialiased">
        <NextIntlClientProvider>
          <ScrollBackground />
          <SmoothScroll />
          <Intro />
          <Header searchIndex={searchIndex} />
          <main id="main">{children}</main>
          <Footer />
          <CheckoutDone />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
