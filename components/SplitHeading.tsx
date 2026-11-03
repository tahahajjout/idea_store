"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);

type Props = { as?: "h1" | "h2"; id?: string; className?: string; children: string };

// A heading that reveals word by word when scrolled into view (words, not letters:
// Arabic letters join). It splits its own text in its own effect, i.e. only after React has
// hydrated it, so the server HTML and the client never disagree. Headings already on screen
// at load are left alone, so nothing flashes.
export default function SplitHeading({ as: Tag = "h2", id, className, children }: Props) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || el.getBoundingClientRect().top < window.innerHeight) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      SplitText.create(el, {
        type: "words",
        mask: "words",
        onSplit: (self) =>
          gsap.from(self.words, {
            yPercent: 105,
            duration: 0.9,
            stagger: 0.05,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 90%", once: true },
          }),
      });
    });
    return () => mm.revert();
  }, [children]);

  return (
    <Tag ref={ref} id={id} className={className}>
      {children}
    </Tag>
  );
}
