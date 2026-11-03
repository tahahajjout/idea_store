// Brand constants. Placeholder links until the client sends the real ones.
// This is the fixed allowlist of external links: nothing else links out.
export const site = {
  name: "Idea",
  year: 2026,
  whatsappNumber: "212600000000", // international format, digits only (placeholder)
  social: {
    instagram: "https://www.instagram.com/idea",
    tiktok: "https://www.tiktok.com/@idea",
  },
} as const;

export function whatsappLink(text: string) {
  return `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(text)}`;
}
