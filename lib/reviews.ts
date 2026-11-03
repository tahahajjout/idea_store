// The only file that reads/writes reviews.
// Demo: seed reviews from JSON + reviews the visitor wrote, kept in localStorage.
// Later: getReviews calls Judge.me from a server route (private token, server-only).
import seed from "@/data/reviews.json";
import { storedReviewSchema, type ReviewInput } from "./validation";
import type { Review } from "./types";

const STORAGE_KEY = "idea-reviews";
const MAX_STORED = 200; // cap what we keep in the browser

export async function getReviews(handle: string): Promise<Review[]> {
  return (seed as Review[]).filter((r) => r.productHandle === handle);
}

// Client only. Invalid or tampered entries are dropped.
export function loadLocalReviews(handle: string): Review[] {
  return readStore()
    .filter((r) => r.productHandle === handle)
    .map((r) => ({ ...r, pending: true }));
}

export function saveLocalReview(handle: string, input: ReviewInput): Review {
  const review = {
    ...input,
    id: crypto.randomUUID(),
    productHandle: handle,
    createdAt: new Date().toISOString(),
  };
  const next = [review, ...readStore()].slice(0, MAX_STORED);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage full or blocked: the review still shows for this visit.
  }
  return { ...review, pending: true };
}

function readStore() {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    if (!Array.isArray(raw)) return [];
    return raw.flatMap((item) => {
      const parsed = storedReviewSchema.safeParse(item);
      return parsed.success ? [parsed.data] : [];
    });
  } catch {
    return [];
  }
}
