/**
 * The Design stage: a block architecture diagram. Every service is drawn as
 * the thing it is (a rack for the worker, stacked discs for the database).
 *
 * A model has strokes, the glowing outlines, and solids, the dark glass inside
 * them that hides whatever is behind. Coordinates are local to the service,
 * with y = 0 on the ground. +z and +x face the viewer.
 */
const TAU = Math.PI * 2;
const range = (n) => Array.from({ length: n }, (_, i) => i);

export const GROUND = -0.55;
/** The diagram needs more air between services than the towers do. */
export const SPREAD = 1.16;
export const PAD = [0.68, 0.62];

const loop = (points) => [...points, points[0]];
const line = (light, ...points) => ({ light, points });

function edges(x, y, z, hx, h, hz, light = 0.9) {
  const at = (sx, sz, top) => [x + sx * hx, y + (top ? h : 0), z + sz * hz];
  const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  return [
    line(light, ...loop(corners.map(([a, b]) => at(a, b, true)))),
    line(light, ...loop(corners.map(([a, b]) => at(a, b, false)))),
    ...corners.map(([a, b]) => line(light, at(a, b, false), at(a, b, true))),
  ];
}
const box = (x, y, z, hx, h, hz, light) => ({
  strokes: edges(x, y, z, hx, h, hz, light),
  solids: [{ kind: "box", x, y, z, hx, h, hz }],
});
/** A rectangle, or any outline, on a face looking at +z. */
const face = (light, z, points) => line(light, ...points.map(([x, y]) => [x, y, z]));
const rect = (light, z, x0, y0, x1, y1) => face(light, z, loop([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]));
const ring = (light, x, y, z, r, n = 48) =>
  line(light, ...range(n + 1).map((i) => [x + Math.cos((i / n) * TAU) * r, y, z + Math.sin((i / n) * TAU) * r]));
const ringX = (light, x, y, z, r, n = 32) =>
  line(light, ...range(n + 1).map((i) => [x, y + Math.cos((i / n) * TAU) * r, z + Math.sin((i / n) * TAU) * r]));

const model = (...parts) => ({
  strokes: parts.flatMap((p) => p.strokes ?? p),
  solids: parts.flatMap((p) => p.solids ?? []),
});

/** Outline of a gear, shared by its strokes and its solid. */
export function gearOutline(r, teeth) {
  return range(teeth).flatMap((t) =>
    [[0, 0.8], [0.18, 1], [0.5, 1], [0.68, 0.8]].map(([a, k]) => {
      const angle = ((t + a) / teeth) * TAU;
      return [Math.cos(angle) * r * k, Math.sin(angle) * r * k];
    })
  );
}
function gear(x, z, r, teeth, h) {
  const outline = gearOutline(r, teeth);
  const at = (y) => loop(outline.map(([a, b]) => [x + a, y, z + b]));
  return {
    strokes: [
      line(0.95, ...at(h)),
      line(0.6, ...at(0)),
      ...outline.map(([a, b]) => line(0.45, [x + a, 0, z + b], [x + a, h, z + b])),
      ring(0.9, x, h, z, r * 0.36, 28),
      ring(0.4, x, h, z, r * 0.62, 32),
    ],
    solids: [{ kind: "gear", x, y: 0, z, r, teeth, h }],
  };
}

const client = () => {
  const front = 0.034;
  return model(
    box(-0.1, 0, 0.02, 0.2, 0.03, 0.13, 0.6),
    box(-0.1, 0.03, 0, 0.04, 0.2, 0.025, 0.6),
    box(-0.1, 0.23, 0, 0.5, 0.68, 0.03),
    [
      rect(0.55, front, -0.56, 0.27, 0.36, 0.87),
      face(0.55, front, [[-0.56, 0.78], [0.36, 0.78]]),
      ...[-0.52, -0.47, -0.42].map((x) => rect(1, front, x, 0.815, x + 0.018, 0.833)),
      rect(0.7, front, -0.5, 0.52, -0.16, 0.72),
      ...[0.71, 0.65, 0.59, 0.53].map((y, i) => face(0.6, front, [[-0.09, y], [i % 2 ? 0.18 : 0.3, y]])),
      ...[0.45, 0.39, 0.33].map((y, i) => face(0.4, front, [[-0.5, y], [0.3 - i * 0.16, y]])),
    ],
    box(0.52, 0, 0.3, 0.1, 0.42, 0.018),
    [rect(0.5, 0.322, 0.44, 0.05, 0.6, 0.37), face(0.7, 0.322, [[0.49, 0.025], [0.55, 0.025]])]
  );
};

const api = () => {
  const front = 0.384;
  return model(
    box(0, 0, 0, 0.54, 0.2, 0.38),
    box(0, 0.24, 0, 0.54, 0.46, 0.38),
    [
      face(1.1, front, [[-0.2, 0.58], [-0.32, 0.47], [-0.2, 0.36]]),
      face(1.1, front, [[-0.04, 0.6], [-0.12, 0.34]]),
      face(1.1, front, [[0.04, 0.58], [0.16, 0.47], [0.04, 0.36]]),
      ...range(3).map((i) => face(0.6, front, [[0.3, 0.38 + i * 0.09], [0.46, 0.38 + i * 0.09]])),
      ...range(7).map((i) => rect(0.7, front, -0.46 + i * 0.135, 0.06, -0.37 + i * 0.135, 0.14)),
      ...range(6).map((i) => line(0.35, [-0.4, 0.704, -0.25 + i * 0.1], [0.4, 0.704, -0.25 + i * 0.1])),
      ...range(4).map((i) => line(0.35, [0.544, 0.33 + i * 0.09, -0.26], [0.544, 0.33 + i * 0.09, 0.26])),
    ]
  );
};

const cache = () =>
  model(
    box(0, 0, 0, 0.56, 0.1, 0.44, 0.7),
    ...[-0.3, -0.1, 0.1, 0.3].map((z) => box(0, 0.1, z, 0.48, 0.44, 0.03)),
    range(4).map((i) => rect(0.7, 0.334, -0.42 + i * 0.22, 0.24, -0.25 + i * 0.22, 0.46)),
    range(12).map((i) => face(0.5, 0.334, [[-0.42 + i * 0.076, 0.11], [-0.42 + i * 0.076, 0.17]]))
  );

const queue = () => {
  const y = 0.36;
  const r = 0.27;
  return {
    strokes: [
      ...[-0.6, -0.3, 0, 0.3, 0.6].map((x) => ringX(0.95, x, y, 0, r)),
      ringX(0.6, 0.604, y, 0, r * 0.7),
      ...range(14).map((i) => {
        const a = (i / 14) * TAU;
        return line(0.3, [-0.6, y + Math.cos(a) * r, Math.sin(a) * r], [0.6, y + Math.cos(a) * r, Math.sin(a) * r]);
      }),
      ...edges(-0.4, 0, 0, 0.05, 0.1, 0.24, 0.6),
      ...edges(0.4, 0, 0, 0.05, 0.1, 0.24, 0.6),
    ],
    solids: [
      { kind: "pipe", x: 0, y, z: 0, r, h: 1.2 },
      { kind: "box", x: -0.4, y: 0, z: 0, hx: 0.05, h: 0.1, hz: 0.24 },
      { kind: "box", x: 0.4, y: 0, z: 0, hx: 0.05, h: 0.1, hz: 0.24 },
    ],
  };
};

const agent = () => {
  const quarter = (fn) => range(4).flatMap((q) => fn((a, y, b) => [[a, y, b], [b, y, -a], [-a, y, -b], [-b, y, a]][q]));
  const star = range(8).map((i) => {
    const r = i % 2 ? 0.055 : 0.19;
    return [Math.cos((i / 8) * TAU) * r, 0.444, Math.sin((i / 8) * TAU) * r];
  });
  return model(
    box(0, 0.04, 0, 0.52, 0.08, 0.52),
    box(0, 0.12, 0, 0.42, 0.14, 0.42),
    box(0, 0.26, 0, 0.27, 0.18, 0.27, 1.1),
    quarter((at) => range(7).map((i) => line(0.8, at(0.52, 0.08, -0.39 + i * 0.13), at(0.6, 0.08, -0.39 + i * 0.13), at(0.6, 0, -0.39 + i * 0.13)))),
    quarter((at) => range(4).map((i) => line(0.55, at(0.28, 0.264, -0.18 + i * 0.12), at(0.4, 0.264, -0.27 + i * 0.18)))),
    [line(1.2, ...loop(star))],
    // What it is thinking about, hovering over the die.
    [0.62, 0.76, 0.9].map((y, i) => {
      const h = 0.25 - i * 0.07;
      return line(0.75 - i * 0.15, ...loop([[-h, y, -h], [h, y, -h], [h, y, h], [-h, y, h]]));
    })
  );
};

const tools = () => model(gear(-0.14, -0.1, 0.44, 10, 0.26), gear(0.42, 0.33, 0.24, 8, 0.18));

const worker = () =>
  model(
    ...[-0.4, 0, 0.4].map((x) => box(x, 0, 0, 0.17, 1, 0.32)),
    [-0.4, 0, 0.4].flatMap((x, r) =>
      range(8).flatMap((i) => [
        rect(0.45, 0.324, x - 0.14, 0.06 + i * 0.115, x + 0.14, 0.145 + i * 0.115),
        face((i + r) % 3 ? 0.6 : 1.4, 0.326, [[x + 0.07, 0.1 + i * 0.115], [x + 0.11, 0.1 + i * 0.115]]),
      ])
    )
  );

const database = () =>
  model(
    ...range(3).map((i) => {
      const y = i * 0.31;
      const r = 0.48;
      return {
        strokes: [
          ring(1, 0, y + 0.25, 0, r),
          ring(0.8, 0, y, 0, r),
          ...range(20).map((k) => {
            const a = (k / 20) * TAU;
            return line(0.28, [Math.cos(a) * r, y, Math.sin(a) * r], [Math.cos(a) * r, y + 0.25, Math.sin(a) * r]);
          }),
        ],
        solids: [{ kind: "disc", x: 0, y, z: 0, r, h: 0.25 }],
      };
    }),
    [ring(0.6, 0, 0.872, 0, 0.36, 40), ring(0.4, 0, 0.872, 0, 0.22, 32)]
  );

/** Same order as NODES in layouts.js. */
export const MODELS = [client(), api(), cache(), queue(), agent(), tools(), worker(), database()];
