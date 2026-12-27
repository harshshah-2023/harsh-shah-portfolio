/**
 * Drawn artwork for projects without screenshots, in the same threads of
 * light as the home page: each one a picture of the thing itself.
 */
const WARM = "#ffb066";
const ICE = "#a9dcff";
const range = (n) => Array.from({ length: n }, (_, i) => i);

/** A week of doses as rings; the missed one glows. */
function Doses() {
  return range(28).map((i) => {
    const cx = 80 + (i % 7) * 80;
    const cy = 80 + Math.floor(i / 7) * 80;
    const missed = i === 18;
    return range(missed ? 6 : 3).map((k) => (
      <circle key={`${i}-${k}`} cx={cx} cy={cy} r={26 - k * 4} stroke={missed ? WARM : ICE} opacity={missed ? 1 : i > 18 ? 0.22 : 0.6 - k * 0.12} />
    ));
  });
}

/** Crop rows, bent around the plant where disease was found. */
function Field() {
  return range(34).map((r) => {
    const y0 = 20 + r * 11;
    let bend = 0;
    const d = range(65)
      .map((i) => {
        const x = i * 10;
        const dx = (x - 420) / 95;
        const dy = (y0 - 190) / 70;
        const pull = Math.exp(-(dx * dx + dy * dy));
        bend = Math.max(bend, pull);
        return `${i ? "L" : "M"}${x} ${(y0 + (y0 < 190 ? -34 : 34) * pull + Math.sin(x / 60 + r / 4) * 4).toFixed(1)}`;
      })
      .join("");
    return <path key={r} d={d} stroke={bend > 0.35 ? WARM : ICE} opacity={bend > 0.35 ? 0.95 : 0.42} />;
  });
}

/** A street of buildings in contour lines, one listing picked out. */
const HOUSES = [[30, 90, 5], [140, 70, 11], [230, 110, 7], [360, 80, 14], [460, 60, 8], [540, 80, 10]];
function Street() {
  return HOUSES.map(([x, w, floors], h) =>
    range(floors * 2).map((k) => (
      <path
        key={`${h}-${k}`}
        d={`M${x} ${360 - k * 11}l${w * 0.45} 16l${w * 0.55} -16l${-w * 0.45} -14z`}
        stroke={h === 3 ? WARM : ICE}
        opacity={h === 3 ? 0.95 : 0.4}
      />
    ))
  );
}

const ART = { "iot-healthcare": Doses, "ai-agriculture": Field, "real-estate": Street };

export default function ThreadArt({ category, label }) {
  const Art = ART[category] ?? Field;
  return (
    <svg viewBox="0 0 640 400" preserveAspectRatio="xMidYMid slice" role="img" aria-label={label} fill="none" strokeWidth="1.4" className="block h-full w-full bg-ink-950">
      <Art />
    </svg>
  );
}
