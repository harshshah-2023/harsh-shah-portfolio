/**
 * Finishes a scroll for the visitor. When scrolling stops between two stages,
 * the page carries on to the next one in the direction they were going, on a
 * soft curve. Any new input takes over immediately.
 *
 * @param {() => number[]} getStops  scroll offsets the page may rest at
 */
export function createGlide(getStops) {
  let frame = 0;
  let idle = 0;
  let restedAt = window.scrollY;
  let touching = false;
  const gliding = () => frame !== 0;

  const stop = () => {
    cancelAnimationFrame(frame);
    frame = 0;
  };

  const glideTo = (to) => {
    stop();
    const from = window.scrollY;
    const distance = to - from;
    if (Math.abs(distance) < 2) {
      restedAt = to;
      return;
    }
    const duration = 650 + Math.min(650, Math.abs(distance) * 0.7);
    let start = 0;
    const step = (now) => {
      start ||= now;
      const p = Math.min(1, (now - start) / duration);
      window.scrollTo({ top: from + distance * (1 - (1 - p) ** 4), behavior: "instant" });
      if (p < 1) frame = requestAnimationFrame(step);
      else {
        frame = 0;
        restedAt = to;
      }
    };
    frame = requestAnimationFrame(step);
  };

  const settle = () => {
    if (touching || gliding()) return;
    const y = window.scrollY;
    const stops = getStops();
    const next = stops.findIndex((s) => s > y + 1);
    // Past the last stage the page scrolls normally.
    if (next <= 0) {
      restedAt = y;
      return;
    }
    const before = stops[next - 1];
    const after = stops[next];
    const progress = (y - before) / (after - before);
    // A small nudge is enough to commit to the way they were heading.
    const forward = y > restedAt ? progress > 0.08 : progress > 0.92;
    glideTo(forward ? after : before);
  };

  const onScroll = () => {
    if (gliding()) return;
    clearTimeout(idle);
    idle = setTimeout(settle, 130);
  };
  const interrupt = () => gliding() && stop();
  const onTouchStart = () => {
    touching = true;
    interrupt();
  };
  const onTouchEnd = () => {
    touching = false;
    onScroll();
  };

  const passive = { passive: true };
  const events = {
    scroll: onScroll,
    wheel: interrupt,
    keydown: interrupt,
    pointerdown: interrupt,
    touchstart: onTouchStart,
    touchend: onTouchEnd,
    touchcancel: onTouchEnd,
  };
  for (const [type, fn] of Object.entries(events)) window.addEventListener(type, fn, passive);
  return () => {
    stop();
    clearTimeout(idle);
    for (const [type, fn] of Object.entries(events)) window.removeEventListener(type, fn, passive);
  };
}
