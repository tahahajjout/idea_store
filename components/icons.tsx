// Small UI icons. Decorative: the button around each one carries the label.
const base = { width: 22, height: 22, viewBox: "0 0 24 24", "aria-hidden": true } as const;

export function MenuIcon() {
  return (
    <svg {...base} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

// A grid of `cols` columns: shows the layout the density button switches to.
export function GridIcon({ cols }: { cols: 2 | 3 }) {
  const xs = cols === 2 ? [4, 13] : [3.5, 10, 16.5];
  const w = cols === 2 ? 7 : 4;
  return (
    <svg {...base} fill="none" stroke="currentColor" strokeWidth="1.6">
      {xs.flatMap((x) => [4, 13].map((y) => <rect key={`${x}-${y}`} x={x} y={y} width={w} height="7" rx="1" />))}
    </svg>
  );
}

export function CloseIcon() {
  return (
    <svg {...base} fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

export function SearchIcon() {
  return (
    <svg {...base} fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16 16l4.5 4.5" />
    </svg>
  );
}

// Points forward in the reading direction, so it mirrors in RTL. `back` flips it.
export function ArrowIcon({ back }: { back?: boolean }) {
  return (
    <svg
      {...base}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      className={back ? "-scale-x-100 rtl:scale-x-100" : "rtl:-scale-x-100"}
    >
      <path d="M4 12h16M14 6l6 6-6 6" />
    </svg>
  );
}

export function BagIcon() {
  return (
    <svg {...base} fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M5 8h14l-1 12H6L5 8z" />
      <path d="M9 8V6.5a3 3 0 016 0V8" />
    </svg>
  );
}

export function CheckIcon() {
  return (
    <svg {...base} fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M5 12.5l4.5 4.5L19 7.5" pathLength={1} className="check-path" />
    </svg>
  );
}
