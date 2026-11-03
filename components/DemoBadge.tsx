import { useTranslations } from "next-intl";

export default function DemoBadge() {
  const t = useTranslations("demo");
  return (
    <p className="rounded-full bg-ink px-2.5 py-1 text-xs font-medium text-cream">
      {t("badge")}
    </p>
  );
}
