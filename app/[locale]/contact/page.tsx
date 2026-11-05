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
    { network: "email", href: `mailto:${site.email}` },
  ];

  return (
    <div className="px-3 pt-32 md:px-6 md:pt-40">
      <PageTitle title={t("title")} intro={t("intro")} />
      <Reveal className="mt-14 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {links.map(({ network, href }) => (
          <li key={network}>
            <a
              href={href}
              {...(network === "email" ? {} : { target: "_blank", rel: "noopener noreferrer" })}
              className="glass group flex items-center gap-4 rounded-3xl p-6 transition hover:bg-cream active:scale-[0.99] md:p-8"
            >
              <SocialIcon network={network} />
              <span className="min-w-0 flex-1">
                <span className="block text-2xl font-medium tracking-tight">{t(network)}</span>
                {network === "email" && <span className="block truncate text-sm text-brown-700">{site.email}</span>}
              </span>
              <span className="transition group-hover:translate-x-1 rtl:group-hover:-translate-x-1">
                <ArrowIcon />
              </span>
              {network !== "email" && <span className="sr-only">({t("newTab")})</span>}
            </a>
          </li>
        ))}
      </Reveal>
    </div>
  );
}
