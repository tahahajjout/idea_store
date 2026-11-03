import gsap from "gsap";

// A copy of the product photo flies from the main image into the header bag, which then bounces.
// Transform + opacity only. Resolves when the flight lands (at once for reduced motion).
export function flyToCart(): Promise<void> {
  const from = document.getElementById("product-main-image");
  const to = document.getElementById("cart-button");
  const photo = from?.querySelector<HTMLImageElement>('img:not([aria-hidden="true"])');
  if (!from || !to || !photo || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return Promise.resolve();
  }

  const a = from.getBoundingClientRect();
  const b = to.getBoundingClientRect();
  const ghost = photo.cloneNode() as HTMLImageElement;
  ghost.alt = "";
  ghost.removeAttribute("srcset");
  Object.assign(ghost.style, {
    position: "fixed",
    left: `${a.left}px`,
    top: `${a.top}px`,
    width: `${a.width}px`,
    height: `${a.height}px`,
    objectFit: "cover",
    zIndex: "60",
    pointerEvents: "none",
    borderRadius: "16px",
    transformOrigin: "center",
  });
  document.body.appendChild(ghost);

  const scale = Math.max(0.06, b.width / a.width);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);

  return new Promise((resolve) => {
    gsap
      .timeline({
        onComplete: () => {
          ghost.remove();
          resolve();
        },
      })
      .to(ghost, { scale: 0.55, duration: 0.25, ease: "power2.out" })
      .to(ghost, { x: dx, y: dy, scale, opacity: 0.4, duration: 0.7, ease: "power3.inOut" })
      .to(to, { scale: 1.25, duration: 0.15, ease: "power2.out" }, "-=0.1")
      .to(to, { scale: 1, duration: 0.45, ease: "elastic.out(1, 0.4)" });
  });
}
