import { GROUND, MODELS, PAD, SPREAD } from "./architecture";
import { LAND_BITS } from "./land";

/**
 * The whole journey is drawn with the same STRANDS threads of light, each a
 * polyline of POINTS vertices. A layout says where every vertex sits; moving
 * between stages re-threads the same strands into the next shape.
 *
 * Each layout is RGBA floats: x, y, z, and light. Light is 0..1 brightness,
 * plus 2 when the vertex takes the stage's accent colour.
 */
export const STRANDS = 128;
export const POINTS = 256;
const TAU = Math.PI * 2;

/* Deterministic, so every visit sees the same shapes. */
let seed = 7;
const rand = () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
const span = (a, b) => a + (b - a) * rand();
const lerp = (a, b, t) => a + (b - a) * t;

function weave(place) {
  const out = new Float32Array(STRANDS * POINTS * 4);
  for (let s = 0; s < STRANDS; s++) {
    const strand = place(s);
    for (let i = 0; i < POINTS; i++) out.set(strand(i / (POINTS - 1), i), (s * POINTS + i) * 4);
  }
  return out;
}

/* ---------- 0. The whole job as one endless loop ---------- */

/** Where each stage sits on the loop, as a fraction of a lap. */
export const STATIONS = [
  { key: "explore", at: 0.15 },
  { key: "design", at: 0.36 },
  { key: "develop", at: 0.62 },
  { key: "test", at: 0.76 },
  { key: "deploy", at: 0.9 },
];

/*
 * What the bundle of threads looks like along the lap: half width, half
 * height, and how tangled it is. A mess goes in; lanes, then a solid beam,
 * then a wide wave come out, and the wave frays into the next request.
 */
const BUNDLE = [
  [0, 0.34, 0.3, 0.75],
  [0.15, 0.42, 0.4, 0.85],
  [0.27, 0.42, 0.12, 0.25],
  [0.36, 0.5, 0.015, 0],
  [0.48, 0.44, 0.015, 0],
  [0.58, 0.3, 0.26, 0],
  [0.8, 0.3, 0.26, 0],
  [0.9, 0.66, 0.05, 0.04],
  [1, 0.34, 0.3, 0.75],
];
function bundleAt(u) {
  const next = Math.max(1, BUNDLE.findIndex((b) => b[0] >= u));
  const [a, b] = [BUNDLE[next - 1], BUNDLE[next]];
  const f = (u - a[0]) / (b[0] - a[0]);
  const e = f * f * (3 - 2 * f);
  return [1, 2, 3].map((k) => lerp(a[k], b[k], e));
}

/** A figure of eight: over the left lobe first, then the right. */
function lap(u) {
  const a = (u + 0.25) * TAU;
  const d = 1 + Math.sin(a) ** 2;
  return [(3.75 * Math.cos(a)) / d, (-4.1 * Math.sin(a) * Math.cos(a)) / d, 0.55 * Math.sin(a)];
}
/** A point beside the path: `side` in the plane of the loop, `up` out of it. */
function beside(u, side, up) {
  const p = lap(u);
  const q = lap(u + 0.001);
  const [dx, dy] = [q[0] - p[0], q[1] - p[1]];
  const len = Math.hypot(dx, dy);
  // Half a turn per lap, so the loop has only one side, like the work.
  const roll = (u - 0.36) * Math.PI + 0.5;
  const s = side * Math.cos(roll) - up * Math.sin(roll);
  const z = side * Math.sin(roll) + up * Math.cos(roll);
  return [p[0] - (dy / len) * s, p[1] + (dx / len) * s, p[2] + z];
}
/** Where a station's label goes: outside its lobe. */
export function stationLabel(at) {
  const p = lap(at);
  const centre = Math.sign(p[0]) * 2.1;
  const out = [p[0] - centre, p[1] * 1.6];
  const len = Math.hypot(...out);
  return [p[0] + (out[0] / len) * 1.35, p[1] + (out[1] / len) * 1.02, p[2]];
}

const THREADS = 96;
const GATE_START = THREADS;
const RIB_START = GATE_START + STATIONS.length * 4;
function cycle() {
  const ribs = Array.from({ length: 72 }, (_, i) => {
    const u = 0.545 + (i / 71) * 0.29;
    const [w, h] = bundleAt(u);
    const corners = [[-w, -h], [w, -h], [w, h], [-w, h], [-w, -h]];
    return { light: i % 6 ? 0.45 : 1, points: corners.map(([a, b]) => beside(u, a, b)) };
  });
  const cage = share(ribs, STRANDS - RIB_START);

  return weave((s) => {
    if (s >= RIB_START) return cage[s - RIB_START];
    if (s >= GATE_START) {
      // A gate at each station: rings the work has to pass through.
      const { at } = STATIONS[Math.floor((s - GATE_START) / 4)];
      const ply = (s - GATE_START) % 4;
      const r = [0.68, 0.7, 0.75, 0.7][ply];
      const u = at + [0, 0.006, 0.003, -0.006][ply];
      return (v) => {
        const p = lap(u);
        const q = lap(u + 0.001);
        const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
        const [nx, ny] = [-(q[1] - p[1]) / len, (q[0] - p[0]) / len];
        const a = v * TAU;
        const dash = ply === 2 && Math.floor(v * 60) % 2;
        return [p[0] + nx * Math.cos(a) * r, p[1] + ny * Math.cos(a) * r, p[2] + Math.sin(a) * r, dash ? 0 : 0.6];
      };
    }
    const lane = ((s % 24) / 23) * 2 - 1;
    const layer = (Math.floor(s / 24) / 3) * 2 - 1;
    const k = Array.from({ length: 4 }, () => Math.round(span(5, 15)));
    const o = Array.from({ length: 4 }, () => rand() * TAU);
    const wild = span(0.35, 0.95);
    const major = s % 24 === 0 || s % 24 === 23;
    return (u) => {
      const [w, h, mess] = bundleAt(u);
      const a = u * TAU;
      const x = (Math.sin(k[0] * a + o[0]) + Math.sin(k[1] * a + o[1]) * 0.6) * 0.55 * wild;
      const y = (Math.sin(k[2] * a + o[2]) + Math.sin(k[3] * a + o[3]) * 0.6) * 0.55 * wild;
      return [...beside(u, lerp(lane * w, x, mess), lerp(layer * h, y, mess)), major ? 0.85 : 0.34 + mess * 0.12];
    };
  });
}

/* ---------- 1. The request: a tangle ---------- */
function tangle() {
  return weave((s) => {
    const k = Array.from({ length: 6 }, () => span(0.6, 2.6));
    const o = Array.from({ length: 6 }, () => rand() * TAU);
    const size = span(1.5, 2.9);
    const light = s % 9 === 0 ? 2.8 : span(0.2, 0.5);
    return (u) => {
      const a = u * TAU;
      return [
        size * (Math.sin(k[0] * a + o[0]) * 0.72 + Math.sin(k[1] * a * 1.7 + o[1]) * 0.28),
        size * 0.85 * (Math.sin(k[2] * a + o[2]) * 0.72 + Math.cos(k[3] * a * 1.6 + o[3]) * 0.28),
        size * 0.8 * Math.sin(k[4] * a + o[4]),
        light,
      ];
    };
  });
}

/* ---------- 2. The brief: the tangle combed into lines of text ---------- */
function brief() {
  return weave((s) => {
    // Four threads per line of text gives each line some weight.
    const line = Math.floor(s / 4);
    const ply = s % 4;
    const marked = [4, 5, 14, 23].includes(line);
    const last = line % 7 === 6;
    const width = last ? span(1.6, 2.6) : span(3.9, 4.3);
    seed = 991 + line * 37;
    const breaks = [];
    for (let x = 0; x < 1; ) {
      x += span(0.05, 0.16);
      breaks.push(x);
    }
    const y = 2.45 - line * 0.155 - Math.floor(line / 7) * 0.08 - ply * 0.017;
    return (u) => {
      const gap = breaks.some((b) => Math.abs(u - b) < 0.011);
      return [-2.1 + u * width, y, marked ? 0.35 : 0, gap ? 0 : marked ? 3 : 0.8];
    };
  });
}

/* ---------- 3. The design: services and the lines between them ---------- */
// `top` is where the label floats; `below` puts it on the floor in front.
export const NODES = [
  { label: "Client", top: 1, at: [-3.1, 0], half: [0.5, 0.6], tall: 1.5 },
  { label: "API", top: 0.92, at: [-1.15, 0], half: [0.5, 0.4], tall: 2.6 },
  { label: "Cache", top: 0.65, at: [-1.15, -1.95], half: [0.7, 0.55], tall: 1.0 },
  { label: "Queue", below: true, at: [-1.15, 1.95], half: [0.6, 0.5], tall: 1.4 },
  { label: "Agent", top: 1, at: [1, 0], half: [0.5, 0.42], tall: 3.1 },
  { label: "Tools", top: 0.45, at: [1, -1.95], half: [0.5, 0.6], tall: 1.7 },
  { label: "Worker", below: true, at: [1, 1.95], half: [0.7, 0.55], tall: 0.95 },
  { label: "Database", top: 1.14, at: [3.1, 0], half: [0.55, 0.6], tall: 1.6 },
];
export const EDGES = [[0, 1], [1, 4], [4, 5], [4, 7], [1, 2], [1, 3], [3, 6], [6, 7]];
export const PER_NODE = 12;
export const EDGE_START = NODES.length * PER_NODE;

/**
 * Draws a list of strokes with one thread. Corners are kept exact, and the
 * thread goes dark while it travels from one stroke to the next.
 */
function trace(strokes) {
  const measured = strokes.map((stroke) => {
    const lengths = stroke.points.slice(1).map((p, i) => Math.hypot(...p.map((c, k) => c - stroke.points[i][k])));
    return { ...stroke, lengths };
  });
  const total = measured.reduce((sum, m) => sum + m.lengths.reduce((a, b) => a + b, 0), 0);
  const fixed = measured.reduce((sum, m) => sum + m.lengths.length + 3, 0);
  const spare = Math.max(0, POINTS - fixed);
  const out = [];
  for (const { light, points, lengths } of measured) {
    out.push([...points[0], 0], [...points[0], light]);
    lengths.forEach((length, i) => {
      const steps = 1 + Math.floor((spare * length) / total);
      for (let s = 1; s <= steps; s++) out.push([...points[i].map((c, k) => lerp(c, points[i + 1][k], s / steps)), light]);
    });
    out.push([...points[points.length - 1], 0]);
  }
  if (import.meta.env.DEV && out.length > POINTS) console.warn("Thread too short for its strokes:", out.length);
  const last = [...out[out.length - 1].slice(0, 3), 0];
  return (u, i) => out[i] ?? last;
}

/** Shares strokes out between threads, longest first, so all are equally busy. */
function share(strokes, threads) {
  const piles = Array.from({ length: threads }, () => ({ load: 0, strokes: [] }));
  const cost = (stroke) => stroke.points.length + 2;
  for (const stroke of [...strokes].sort((a, b) => cost(b) - cost(a))) {
    const pile = piles.reduce((least, p) => (p.load < least.load ? p : least));
    pile.strokes.push(stroke);
    pile.load += cost(stroke);
  }
  return piles.map((p) => trace(p.strokes));
}

/** A wire along the ground, turning at right angles. */
function wire(from, to, offset) {
  const [a, b] = [from, to].map((n) => NODES[n].at.map((c) => c * SPREAD));
  const dx = Math.sign(b[0] - a[0]);
  const dz = Math.sign(b[1] - a[1]);
  const y = GROUND + 0.02;
  if (dx && dz) {
    // Out sideways, then along to the target.
    return [
      [a[0] + dx * PAD[0], y, a[1] + offset],
      [b[0] - offset * dx * dz, y, a[1] + offset],
      [b[0] - offset * dx * dz, y, b[1] - dz * PAD[1]],
    ];
  }
  return dx
    ? [[a[0] + dx * PAD[0], y, a[1] + offset], [b[0] - dx * PAD[0], y, b[1] + offset]]
    : [[a[0] + offset, y, a[1] + dz * PAD[1]], [b[0] + offset, y, b[1] - dz * PAD[1]]];
}
function arrowhead(path) {
  const [p, q] = path.slice(-2);
  const dx = Math.sign(q[0] - p[0]);
  const dz = Math.sign(q[2] - p[2]);
  const wing = (s) => [q[0] - dx * 0.17 + dz * 0.11 * s, q[1], q[2] - dz * 0.17 + dx * 0.11 * s];
  return [wing(1), q, wing(-1)];
}

function network() {
  const services = NODES.flatMap((node, n) => {
    const [x, z] = node.at.map((c) => c * SPREAD);
    const accent = node.label === "Agent" ? 2 : 0;
    const [w, d] = PAD;
    const c = 0.12;
    const pad = [[-w + c, -d], [w - c, -d], [w, -d + c], [w, d - c], [w - c, d], [-w + c, d], [-w, d - c], [-w, -d + c], [-w + c, -d]];
    const strokes = [...MODELS[n].strokes, { light: 0.5, points: pad.map(([a, b]) => [a, 0.01, b]) }];
    return share(
      strokes.map((s) => ({
        light: Math.min(1.4, s.light) + accent,
        points: s.points.map((p) => [x + p[0], GROUND + p[1], z + p[2]]),
      })),
      PER_NODE
    );
  });

  // The floor: a faint grid, and a dashed line around what runs on our side.
  const floor = [];
  const flat = (light, x0, z0, x1, z1) => floor.push({ light, points: [[x0, GROUND, z0], [x1, GROUND, z1]] });
  for (let i = 0; i <= 24; i++) flat(0.1, -4.8 + i * 0.4, -3.2, -4.8 + i * 0.4, 3.2);
  for (let i = 0; i <= 16; i++) flat(0.1, -4.8, -3.2 + i * 0.4, 4.8, -3.2 + i * 0.4);
  const [left, right, back, front] = [-2.4, 4.6, -3.1, 3.1];
  for (let x = left; x < right - 0.05; x += 0.25) {
    flat(0.7, x, back, x + 0.14, back);
    flat(0.7, x, front, x + 0.14, front);
  }
  for (let z = back; z < front - 0.05; z += 0.25) {
    flat(0.7, left, z, left, z + 0.14);
    flat(0.7, right, z, right, z + 0.14);
  }
  const ground = share(floor, EDGES.length);

  return weave((s) => {
    if (s < EDGE_START) return services[s];
    const e = Math.floor((s - EDGE_START) / 4);
    const ply = (s - EDGE_START) % 4;
    // Two rails, a core with the arrowhead, and one thread left for the floor.
    if (ply === 3) return ground[e];
    if (ply < 2) return trace([{ light: 0.6, points: wire(...EDGES[e], ply ? 0.045 : -0.045) }]);
    const core = wire(...EDGES[e], 0);
    return trace([{ light: 0.35, points: core }, { light: 1.4, points: arrowhead(core) }]);
  });
}

/* ---------- 4. The build: each service wound upwards into a tower ---------- */
function towers() {
  return weave((s) => {
    if (s < EDGE_START) {
      const node = NODES[Math.floor(s / PER_NODE)];
      const k = s % PER_NODE;
      const [hx, hz] = node.half;
      const floors = 3;
      const corner = [[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]];
      const agent = node.label === "Agent";
      return (u) => {
        const t = u * floors;
        const floor = Math.min(floors - 1, Math.floor(t));
        const side = Math.min(3.9999, (t - floor) * 4);
        const c = Math.floor(side);
        const f = side - c;
        const h = (k + (floor + Math.max(0, (t - floor - 0.97) / 0.03)) / floors) / PER_NODE;
        // Upper storeys step in, the way a real tower does.
        const inset = h > 0.72 ? 0.72 : 1;
        return [
          node.at[0] + lerp(corner[c][0], corner[c + 1][0], f) * hx * inset,
          -0.55 + h * node.tall,
          node.at[1] + lerp(corner[c][1], corner[c + 1][1], f) * hz * inset,
          agent ? 2.7 : 0.55,
        ];
      };
    }
    // Wires become the ground they stand on.
    const k = s - EDGE_START;
    const along = k < 16;
    const p = lerp(-1, 1, (k % 16) / 15);
    return (u) => (along ? [lerp(-4.2, 4.2, u), -0.55, p * 3, 0.3] : [p * 4.2, -0.55, lerp(-3, 3, u), 0.3]);
  });
}

/* ---------- 5. Production: latitudes, lit where there is land ---------- */
export const EARTH_RADIUS = 2.55;
export const HOME = { lat: 19.08, lon: 72.88 }; // Mumbai
export function onEarth(lat, lon, r) {
  const phi = (lat * Math.PI) / 180;
  const theta = (lon * Math.PI) / 180;
  return [r * Math.cos(phi) * Math.sin(theta), r * Math.sin(phi), r * Math.cos(phi) * Math.cos(theta)];
}
function earth() {
  const bytes = Uint8Array.from(atob(LAND_BITS), (c) => c.charCodeAt(0));
  return weave((s) => {
    const lat = 84 - (s / (STRANDS - 1)) * 150;
    return (u, i) => {
      const bit = s * POINTS + i;
      const land = (bytes[bit >> 3] >> (bit & 7)) & 1;
      return [...onEarth(lat, -180 + u * 360, EARTH_RADIUS + (land ? 0.05 : 0)), land ? 0.95 : 0.07];
    };
  });
}

export const LAYOUT = { cycle: 0, tangle: 1, brief: 2, network: 3, towers: 4, earth: 5 };

/** All layouts stacked into one texture-shaped array, LAYOUT order. */
export function createLayouts() {
  seed = 7;
  const all = [cycle(), tangle(), brief(), network(), towers(), earth()];
  const data = new Float32Array(all.length * STRANDS * POINTS * 4);
  all.forEach((layout, i) => data.set(layout, i * layout.length));
  return { data, count: all.length };
}
