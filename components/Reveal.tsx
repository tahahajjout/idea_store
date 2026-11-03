"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

type Props = { as?: "ul" | "div"; className?: string; children: React.ReactNode };

// A list whose items rise in, staggered, as they scroll into view.
// It animates only its own children, from its own effect, i.e. after React has hydrated it.
// Items already on screen at load are left alone, so nothing flashes.
export default function Reveal({ as: Tag = "ul", className, children }: Props) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const items = [...el.children].filter((c) => c.getBoundingClientRect().top > window.innerHeight);
      if (!items.length) return;
      gsap.set(items, { opacity: 0, y: 32 });
      ScrollTrigger.batch(items, {
        start: "top 92%",
        once: true,
        onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 0.8, stagger: 0.07, ease: "power3.out" }),
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <Tag ref={ref as React.RefObject<never>} className={className}>
      {children}
    </Tag>
  );
}
