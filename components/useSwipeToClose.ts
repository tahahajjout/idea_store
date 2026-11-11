"use client";

import { useRef } from "react";

const CLOSE_PX = 60;

// Phones: drag the side menu back towards its edge to close it (left, or right in Arabic).
// The panel follows the finger; let go past CLOSE_PX and it closes, otherwise it springs back.
export function useSwipeToClose(close: () => void) {
  const start = useRef<number | null>(null);

  // How far the finger has moved towards the edge (never away from it).
  const offset = (e: React.PointerEvent) => {
    const dx = e.clientX - (start.current ?? e.clientX);
    return document.documentElement.dir === "rtl" ? Math.max(0, dx) : Math.min(0, dx);
  };

  const end = (e: React.PointerEvent<HTMLElement>, cancelled = false) => {
    if (start.current === null) return;
    const dx = offset(e);
    start.current = null;
    // Hand the panel back to the CSS transition: it glides from where the finger left it.
    e.currentTarget.style.transition = "";
    e.currentTarget.style.transform = "";
    if (!cancelled && Math.abs(dx) > CLOSE_PX) close();
  };

  return {
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
      if (e.pointerType === "touch") start.current = e.clientX;
    },
    onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
      if (start.current === null) return;
      e.currentTarget.style.transition = "none";
      e.currentTarget.style.transform = `translateX(${offset(e)}px)`;
    },
    onPointerUp: (e: React.PointerEvent<HTMLElement>) => end(e),
    onPointerCancel: (e: React.PointerEvent<HTMLElement>) => end(e, true),
  };
}
