// Calls `step` for every frame while the element is on the screen, with the time in milliseconds. It
// never does for someone who asked their device for less motion.
export function whileSeen(element: Element, step: (now: number) => void) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let isSeen = false;
  let frame = 0;
  const run = (now: number) => {
    step(now);
    frame = requestAnimationFrame(run);
  };
  const update = () => {
    cancelAnimationFrame(frame);
    if (isSeen && !calm.matches) frame = requestAnimationFrame(run);
  };
  new IntersectionObserver(([entry]) => {
    isSeen = entry.isIntersecting;
    update();
  }).observe(element);
  calm.addEventListener("change", update);
}
