// Brand constants. Social links and email from the client; WhatsApp number still a placeholder.
// This is the fixed allowlist of external links: nothing else links out.
export const site = {
  name: "Idea",
  year: 2026,
  whatsappNumber: "212600000000", // international format, digits only (placeholder)
  social: {
    instagram: "https://www.instagram.com/ideas__daily",
    tiktok: "https://www.tiktok.com/@idea.store21",
  },
  email: "idea.company.contact@gmail.com",
} as const;

export function whatsappLink(text: string) {
  return `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(text)}`;
}
