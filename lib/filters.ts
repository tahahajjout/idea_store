// Shop filters: pure functions, no imports, so `node --test` can run them directly.
// Within one group a product needs to match any choice (OR); across groups it must match all (AND).

export type Filters = { price: string[]; color: string[]; size: string[]; type: string[] };

export type Filterable = { price: number; colors: string[]; sizes: string[]; type: string };

// Price buckets in MAD. `max` is exclusive.
export const priceBuckets = [
  { id: "under-200", min: 0, max: 200 },
  { id: "200-400", min: 200, max: 400 },
  { id: "400-600", min: 400, max: 600 },
  { id: "600-plus", min: 600, max: Infinity },
] as const;

const anyOf = (chosen: string[], has: (v: string) => boolean) => chosen.length === 0 || chosen.some(has);

export function matches(p: Filterable, f: Filters): boolean {
  return (
    anyOf(f.price, (id) => {
      const b = priceBuckets.find((x) => x.id === id);
      return !!b && p.price >= b.min && p.price < b.max;
    }) &&
    anyOf(f.color, (hex) => p.colors.includes(hex)) &&
    anyOf(f.size, (s) => p.sizes.includes(s)) &&
    anyOf(f.type, (t) => p.type === t)
  );
}

export const emptyFilters = (): Filters => ({ price: [], color: [], size: [], type: [] });

export const filterCount = (f: Filters) => f.price.length + f.color.length + f.size.length + f.type.length;

// URL <-> filters. Repeated keys: ?size=M&size=L. Values outside `allowed` are dropped.
export function filtersFromParams(params: URLSearchParams, allowed: Filters): Filters {
  const pick = (key: keyof Filters) =>
    [...new Set(params.getAll(key))].filter((v) => allowed[key].includes(v)).slice(0, 50);
  return { price: pick("price"), color: pick("color"), size: pick("size"), type: pick("type") };
}

export function filtersToParams(f: Filters): URLSearchParams {
  const params = new URLSearchParams();
  for (const key of ["type", "price", "color", "size"] as const) for (const v of f[key]) params.append(key, v);
  return params;
}
