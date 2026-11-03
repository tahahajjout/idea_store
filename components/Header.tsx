import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import SiteMenu from "./SiteMenu";
import SearchDialog, { type SearchItem } from "./SearchDialog";
import Logo from "./Logo";
import DemoBadge from "./DemoBadge";
import CartButton from "./CartButton";

// Fixed glass bar: menu at the inline start, wordmark centred, search and cart at the inline end.
export default function Header({ searchIndex }: { searchIndex: SearchItem[] }) {
  const t = useTranslations("header");
  return (
    <header className="glass animate-rise fixed inset-x-0 top-0 z-40">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:start-3 focus:top-3 focus:z-50 focus:bg-cream focus:px-4 focus:py-2"
      >
        {t("skip")}
      </a>
      <div className="grid h-16 grid-cols-[1fr_auto_1fr] items-center px-2 md:h-20 md:px-6">
        <div className="flex items-center gap-1">
          <SiteMenu />
          <DemoBadge />
        </div>
        <Link href="/" aria-label={t("home")} className="px-2">
          <Logo />
        </Link>
        <div className="flex items-center justify-end gap-1">
          <SearchDialog items={searchIndex} />
          <CartButton />
        </div>
      </div>
    </header>
  );
}
