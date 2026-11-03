import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { searchProducts } from "@/lib/catalog";
import { toCard } from "@/lib/card";
import { searchQuerySchema } from "@/lib/validation";
import type { Locale } from "@/lib/types";
import { Link } from "@/i18n/navigation";
import ProductGrid from "@/components/ProductGrid";
import PageTitle from "@/components/PageTitle";

type Props = PageProps<"/[locale]/search">;

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("search"))("title") };
}

export default async function SearchPage({ searchParams }: Props) {
  const locale = (await getLocale()) as Locale;
  const raw = (await searchParams).q;
  const q = searchQuerySchema.parse(Array.isArray(raw) ? raw[0] : raw);
  const t = await getTranslations("search");
  const tp = await getTranslations("product");
  const results = await searchProducts(q);

  return (
    <div className="px-3 pt-32 md:px-6 md:pt-40">
      <PageTitle title={t("title")} />
      <p className="mt-5 text-lg text-fg" role="status">
        {q ? t("results", { count: results.length, q }) : t("empty")}
      </p>
      {q && results.length === 0 && (
        <p className="mt-2 text-lg text-fg">
          {t("tryAgain")}{" "}
          <Link href="/" className="underline decoration-1 underline-offset-4">
            {tp("back")}
          </Link>
        </p>
      )}
      {results.length > 0 && (
        <div className="mt-12">
          <ProductGrid products={results.map((p) => toCard(p, locale))} />
        </div>
      )}
    </div>
  );
}
