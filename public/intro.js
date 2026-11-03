// Runs before the first paint (blocking, in <head>): show the opening curtain only to
// first-time visitors. The key must match INTRO_KEY in components/Intro.tsx.
try {
  if (!localStorage.getItem("idea-intro-seen")) document.documentElement.classList.add("intro");
} catch {
  // Storage blocked: no intro.
}
