import { ViewTransition } from "react";

// Shared image transition card → product page (View Transitions API via React).
// Same name on both sides makes the browser morph one image into the other.
export default function ProductImage({ handle, children }: { handle: string; children: React.ReactNode }) {
  return <ViewTransition name={`product-${handle}`}>{children}</ViewTransition>;
}
