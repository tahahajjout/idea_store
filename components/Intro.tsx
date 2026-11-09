"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { site } from "@/lib/site";
import { setScrollLocked } from "./SmoothScroll";

export const INTRO_KEY = "idea-intro-seen";

// First visit only. /intro.js adds `intro` to <html> before the first paint when the visitor
// hasn't seen it, so the curtain is there from the start and returning visitors never see a
// flash of it. CSS hides it again after a few seconds if this never runs.
export default function Intro() {
  const curtain = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    const el = curtain.current;
    if (!el || !html.classList.contains("intro")) return;

    // Only a finished animation counts as "seen". The cleanup below just stops it, so React's
    // dev-mode double mount (mount → cleanup → mount) replays it instead of skipping it.
    const finish = () => {
      html.classList.remove("intro");
      setScrollLocked(false);
      try {
        localStorage.setItem(INTRO_KEY, "1");
      } catch {
        // Private mode: it may play again next time, which is fine.
      }
    };

    setScrollLocked(true);
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let tl: gsap.core.Timeline;
    // ~2.2 s in total: the page is usually ready before that, so the intro must not hold it back.
    const ctx = gsap.context(() => {
      tl = gsap.timeline({ onComplete: finish });
      if (reduce) {
        // No travel: the name fades in, holds, and the curtain fades away.
        tl.from("[data-word]", { opacity: 0, duration: 0.5 })
          .to(el, { opacity: 0, duration: 0.5 }, "+=0.5");
      } else {
        tl.from("[data-letter]", { yPercent: 110, duration: 0.8, stagger: 0.08, ease: "power4.out", delay: 0.1 })
          .from("[data-line]", { scaleX: 0, duration: 0.7, ease: "power3.inOut" }, "-=0.5")
          .to("[data-word]", { yPercent: -30, opacity: 0, duration: 0.4, ease: "power3.in" }, "+=0.1")
          .to(el, { yPercent: -100, duration: 0.7, ease: "power4.inOut" }, "-=0.3");
      }
    }, el);

    // Any click, tap or key skips straight to the site.
    const skip = () => tl.progress(1);
    window.addEventListener("pointerdown", skip, { once: true });
    window.addEventListener("keydown", skip, { once: true });

    return () => {
      window.removeEventListener("pointerdown", skip);
      window.removeEventListener("keydown", skip);
      ctx.revert();
    };
  }, []);

  return (
    <div ref={curtain} aria-hidden="true" className="intro-curtain fixed inset-0 z-[100] place-items-center bg-brown-900 text-cream">
      <div data-word className="flex flex-col items-center">
        <p lang="en" className="flex overflow-hidden text-[clamp(5rem,22vw,16rem)] leading-[0.85] font-medium tracking-[-0.07em]">
          {[...site.name].map((ch, i) => (
            <span key={i} data-letter className="inline-block">
              {ch}
            </span>
          ))}
        </p>
        <span data-line className="mt-6 block h-px w-40 origin-left bg-cream/70 rtl:origin-right" />
      </div>
    </div>
  );
}
