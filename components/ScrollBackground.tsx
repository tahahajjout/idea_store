"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePathname } from "@/i18n/navigation";

gsap.registerPlugin(ScrollTrigger);

// Brown at the top → bone (beige-white) after ~one screen of scrolling.
// One scrubbed ScrollTrigger fades a single fixed layer (opacity only, composited).
export default function ScrollBackground() {
  const top = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const html = document.documentElement;
    const tween = gsap.fromTo(
      top.current,
      { opacity: 1 },
      {
        opacity: 0,
        ease: "none",
        scrollTrigger: {
          start: 0,
          end: () => window.innerHeight * 0.9,
          scrub: true,
          // Text flips to brown once the background is mostly beige.
          onUpdate: (self) => html.classList.toggle("is-light", self.progress > 0.5),
          onRefresh: (self) => html.classList.toggle("is-light", self.progress > 0.5),
        },
      },
    );
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [pathname]);

  return (
    <div aria-hidden="true">
      <div className="page-bg" />
      <div ref={top} className="page-bg-top" />
    </div>
  );
}
