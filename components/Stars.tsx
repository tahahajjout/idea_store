// Read-only star display. Fractions show as a partially filled star.
export default function Stars({ value, label }: { value: number; label: string }) {
  return (
    <span role="img" aria-label={label} className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <StarIcon key={n} fill={Math.max(0, Math.min(1, value - n + 1))} />
      ))}
    </span>
  );
}

export function StarIcon({ fill, size = 18 }: { fill: number; size?: number }) {
  const path = "M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7.1L12 17.3 5.8 21l1.6-7.1L2 9.2l7.1-.6z";
  // Mirrored in RTL so partial stars fill from the reading start.
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className="rtl:-scale-x-100">
      <path d={path} fill="currentColor" opacity="0.2" />
      <path d={path} fill="currentColor" style={{ clipPath: `inset(0 ${100 - fill * 100}% 0 0)` }} />
    </svg>
  );
}
