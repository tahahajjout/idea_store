import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import ProductImage from "./ProductImage";

export type CardProduct = {
  handle: string;
  title: string;
  price: string;
  image: { src: string; alt: string };
  hoverImage?: string;
  available: boolean;
  color?: string; // colour code of the variant shown; the link opens the product in that colour
};

// Image first, small text under it. On hover the second photo fades in (opacity only).
export default function ProductCard({ product, priority }: { product: CardProduct; priority?: boolean }) {
  const t = useTranslations("product");
  return (
    <Link
      href={{ pathname: `/products/${product.handle}`, query: product.color ? { color: product.color } : {} }}
      className="group block"
    >
      <div className="relative overflow-hidden">
        {/* Loading: a soft pulse until the photo paints over it. */}
        <span aria-hidden="true" className="skeleton absolute inset-0" />
        <ProductImage handle={product.handle}>
          <Image
            src={product.image.src}
            alt={product.image.alt}
            width={600}
            height={800}
            priority={priority}
            sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw"
            className="relative aspect-[3/4] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
          />
        </ProductImage>
        {product.hoverImage && (
          <Image
            src={product.hoverImage}
            alt=""
            width={600}
            height={800}
            className="absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          />
        )}
        {!product.available && (
          <span className="glass absolute start-2 top-2 rounded-full px-3 py-1 text-xs">{t("soldOut")}</span>
        )}
      </div>
      {/* Narrow cards (3 per row on phones): the price drops under the name instead of colliding. */}
      <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 text-sm">
        <span className="text-fg">{product.title}</span>
        <span className="shrink-0 text-fg tabular-nums opacity-80">{product.price}</span>
      </div>
    </Link>
  );
}
