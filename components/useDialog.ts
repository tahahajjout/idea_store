"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "@/i18n/navigation";
import { setScrollLocked } from "./SmoothScroll";

// Shared behaviour for the menu and search panels, built on native <dialog>:
// showModal() gives the focus trap, Esc and an inert page for free.
// Adds: close on backdrop click and on route change, and stops Lenis while open.
export function useDialog() {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    ref.current?.close();
  }, [pathname]);

  const show = () => {
    ref.current?.showModal();
    setScrollLocked(true);
    setOpen(true);
  };
  const close = () => ref.current?.close();

  const dialogProps = {
    ref,
    onClose: () => {
      setScrollLocked(false);
      setOpen(false);
    },
    // A click on the backdrop lands on the <dialog> element itself.
    onClick: (e: React.MouseEvent<HTMLDialogElement>) => e.target === e.currentTarget && close(),
  };

  return { open, show, close, dialogProps };
}
