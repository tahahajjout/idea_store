import ProductCard, { type CardProduct } from "./ProductCard";
import Reveal from "./Reveal";

// Columns follow the space the grid actually has (container query), so it reflows
// when the shop's filter sidebar takes part of the width.
// flip: the shop animates cards itself with GSAP Flip (data-flip-id).
// Otherwise the cards rise in on scroll (Reveal).
// dense: one more column per row or two (the shop's "more per row" button).
export default function ProductGrid({ products, flip, dense }: { products: CardProduct[]; flip?: boolean; dense?: boolean }) {
  const className = dense
    ? "grid grid-cols-3 gap-x-1.5 gap-y-6 @3xl:grid-cols-4 @3xl:gap-x-3 @6xl:grid-cols-6"
    : "grid grid-cols-2 gap-x-2 gap-y-10 @3xl:grid-cols-3 @3xl:gap-x-4 @6xl:grid-cols-4";
  const items = products.map((p) => (
    <li key={p.handle} data-flip-id={flip ? p.handle : undefined}>
      <ProductCard product={p} />
    </li>
  ));
  return <div className="@container">{flip ? <ul className={className}>{items}</ul> : <Reveal className={className}>{items}</Reveal>}</div>;
}
