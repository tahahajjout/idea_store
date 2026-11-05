// The one filled button style, shared by every form.
export const buttonClass =
  "inline-grid h-13 place-items-center rounded-full bg-brown-900 px-8 text-base font-medium text-cream transition hover:bg-brown-700 active:scale-[0.98] active:bg-brown-600";

// For a button sitting directly on the page background, which may still be brown on a short
// page: it takes the page's text colour as its fill, so it never blends into the background.
export const pageButtonClass =
  "inline-grid h-13 place-items-center rounded-full bg-fg px-8 text-base font-medium text-fg-inverse transition hover:opacity-85 active:scale-[0.98]";
