// One schema per form, shared by the UI now and by API routes later.
// Error messages are keys into messages/*.json → "errors".
import { z } from "zod";

export const reviewSchema = z.object({
  name: z.string().trim().min(1, "nameRequired").max(60, "nameTooLong"),
  rating: z.coerce.number({ error: "ratingRequired" }).int("ratingRequired").min(1, "ratingRequired").max(5, "ratingRequired"),
  comment: z.string().trim().min(3, "commentTooShort").max(1000, "commentTooLong"),
});

// Shape of a review read back from localStorage (untrusted).
export const storedReviewSchema = reviewSchema.extend({
  id: z.string().max(64),
  productHandle: z.string().max(100),
  createdAt: z.iso.datetime(),
});

export const supportSchema = z.object({
  name: z.string().trim().min(1, "nameRequired").max(60, "nameTooLong"),
  email: z.string().trim().max(254, "emailInvalid").pipe(z.email("emailInvalid")),
  message: z.string().trim().min(3, "messageTooShort").max(2000, "messageTooLong"),
});

// One cart line as kept in localStorage (untrusted when read back).
export const MAX_QTY = 10;
const NO_CONTROL = /^\P{Cc}*$/u;
export const cartLineSchema = z.object({
  // No control characters: these values end up in server logs (newlines would forge log lines).
  handle: z.string().max(100).regex(NO_CONTROL),
  size: z.string().max(30).regex(NO_CONTROL),
  color: z.string().max(60).regex(NO_CONTROL),
  qty: z.number().int().min(1).max(MAX_QTY),
});

// What the cart page sends to /api/checkout (untrusted).
export const checkoutSchema = z.object({
  locale: z.enum(["en", "fr", "ar"]),
  lines: z.array(cartLineSchema).min(1).max(50),
});

export const searchQuerySchema = z.string().trim().max(100).catch("");

export type ReviewInput = z.infer<typeof reviewSchema>;
export type SupportInput = z.infer<typeof supportSchema>;

// Maps a failed parse to { field: messageKey } for inline errors.
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0]);
    out[key] ??= issue.message;
  }
  return out;
}
