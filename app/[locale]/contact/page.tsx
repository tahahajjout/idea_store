import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { site, whatsappLink } from "@/lib/site";
import SocialIcon, { type Network } from "@/components/SocialIcon";
import PageTitle from "@/components/PageTitle";
import Reveal from "@/components/Reveal";
import { ArrowIcon } from "@/components/icons";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("contact"))("title") };
}

export default async function ContactPage() {
  const t = await getTranslations("contact");
  const links: { network: Network; href: string }[] = [
    { network: "whatsapp", href: whatsappLink(t("whatsappText")) },
    { network: "instagram", href: site.social.instagram },
    { network: "tiktok", href: site.social.tiktok },
  ];

  return (
    <div className="px-3 pt-32 md:px-6 md:pt-40">
      <PageTitle title={t("title")} intro={t("intro")} />
      <Reveal className="mt-14 grid gap-3 md:grid-cols-3">
        {links.map(({ network, href }) => (
          <li key={network}>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="glass group flex items-center gap-4 rounded-3xl p-6 transition hover:bg-cream active:scale-[0.99] md:p-8"
            >
              <SocialIcon network={network} />
              <span className="flex-1 text-2xl font-medium tracking-tight">{t(network)}</span>
              <span className="transition group-hover:translate-x-1 rtl:group-hover:-translate-x-1">
                <ArrowIcon />
              </span>
              <span className="sr-only">({t("newTab")})</span>
            </a>
          </li>
        ))}
      </Reveal>
    </div>
  );
}
