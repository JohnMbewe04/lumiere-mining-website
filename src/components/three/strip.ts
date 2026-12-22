/** On phones a set of choices is a strip to swipe; on wide screens, a grid. */
export const STRIP =
  "-mx-4 flex snap-x snap-proximity gap-2 overflow-x-auto overscroll-x-contain px-4 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:mx-0 lg:grid lg:overflow-visible lg:p-0";

const behavior = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches ? ("auto" as const) : ("smooth" as const);

/** Brings one choice to the middle of its strip, without moving the page. */
export function centreIn(strip: HTMLElement | null, card: HTMLElement | null | undefined) {
  if (!strip || !card || strip.scrollWidth <= strip.clientWidth) return;
  const a = strip.getBoundingClientRect();
  const b = card.getBoundingClientRect();
  strip.scrollBy({ left: b.left + b.width / 2 - (a.left + a.width / 2), behavior: behavior() });
}

/** Moves a strip along by most of what is showing. */
export function slide(strip: HTMLElement | null, by: 1 | -1) {
  strip?.scrollBy({ left: by * strip.clientWidth * 0.8, behavior: behavior() });
}
