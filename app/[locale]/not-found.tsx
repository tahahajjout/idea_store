import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import PageTitle from "@/components/PageTitle";
import { pageButtonClass } from "@/components/Button";

export default function NotFound() {
  const t = useTranslations("notFound");
  return (
    <div className="px-3 pt-32 md:px-6 md:pt-40">
      <PageTitle title={t("title")} />
      <Link href="/" className={`${pageButtonClass} mt-8`}>
        {t("back")}
      </Link>
    </div>
  );
}
