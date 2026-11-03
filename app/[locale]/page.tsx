import { getLocale, getTranslations } from "next-intl/server";
import { getLatestProducts, getProducts } from "@/lib/catalog";
import { toCard } from "@/lib/card";
import type { Locale } from "@/lib/types";
import HeroSlider from "@/components/HeroSlider";
import ProductGrid from "@/components/ProductGrid";
import SplitHeading from "@/components/SplitHeading";
import { Link } from "@/i18n/navigation";
import { buttonClass } from "@/components/Button";

export default async function HomePage() {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("home");
  const latest = await getLatestProducts(5);
  const others = (await getProducts()).filter((p) => !latest.some((l) => l.id === p.id));

  return (
    <>
      <HeroSlider products={latest.map((p) => toCard(p, locale))} />
      {others.length > 0 && (
        <section aria-labelledby="others-title" className="px-2 pt-24 md:px-6 md:pt-36">
          <SplitHeading id="others-title" className="mb-10 px-1 text-3xl font-medium tracking-tight text-fg md:text-5xl">
            {t("others")}
          </SplitHeading>
          <ProductGrid products={others.map((p) => toCard(p, locale))} />
          <div className="mt-14 flex justify-center">
            <Link href="/shop" className={buttonClass}>
              {t("seeAll")}
            </Link>
          </div>
        </section>
      )}
    </>
  );
}
