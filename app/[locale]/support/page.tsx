import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import SupportForm from "@/components/SupportForm";
import PageTitle from "@/components/PageTitle";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("support"))("title") };
}

export default async function SupportPage() {
  const t = await getTranslations("support");
  return (
    <div className="grid gap-10 px-3 pt-32 md:grid-cols-12 md:px-6 md:pt-40">
      <div className="md:col-span-5">
        <PageTitle title={t("title")} intro={t("intro")} />
      </div>
      <div className="animate-rise md:col-span-6 md:col-start-7" style={{ animationDelay: "120ms" }}>
        <SupportForm />
      </div>
    </div>
  );
}
