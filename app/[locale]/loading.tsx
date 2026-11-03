import { useTranslations } from "next-intl";
import Loader from "@/components/Loader";

// Shown by Next while the next page renders on the server.
export default function Loading() {
  const t = useTranslations("common");
  return <Loader label={t("loading")} />;
}
