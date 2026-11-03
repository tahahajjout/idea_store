import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { site } from "@/lib/site";

// A quiet close: a few links, then the name at full width.
export default function Footer() {
  const t = useTranslations();
  return (
    <footer className="mt-24 overflow-hidden px-3 pb-6 text-brown-900 md:mt-32 md:px-6">
      <nav aria-label={t("nav.label")} className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
        <Link href="/shop" className="hover:underline hover:underline-offset-4">{t("nav.shop")}</Link>
        <Link href="/contact" className="hover:underline hover:underline-offset-4">{t("nav.contact")}</Link>
        <Link href="/support" className="hover:underline hover:underline-offset-4">{t("nav.support")}</Link>
      </nav>
      <p aria-hidden="true" lang="en" className="mt-10 text-[34vw] leading-[0.72] font-medium tracking-[-0.08em]">
        {site.name}
      </p>
      <p className="mt-6 text-sm">{t("footer.copyright", { year: site.year })}</p>
    </footer>
  );
}
