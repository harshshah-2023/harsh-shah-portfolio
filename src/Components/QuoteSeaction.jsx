/** Pull quote (About page). */
export default function QuoteSection() {
  return (
    <figure className="world-develop bg-[var(--bg)] py-[clamp(4rem,9vw,8rem)] text-[color:var(--fg)]">
      <blockquote className="wrap">
        <p className="max-w-[24ch] text-[clamp(1.75rem,4vw,3.75rem)] font-[330] leading-[1.1] tracking-[-0.03em] [font-stretch:112%] [text-wrap:balance]">
          Great software isn&rsquo;t built with lines of code, it&rsquo;s built with lines of thought.
        </p>
        <p className="mt-6 max-w-[42ch] text-lead">
          The way we think shapes what we create and what we create shapes the world.
        </p>
      </blockquote>
    </figure>
  );
}
