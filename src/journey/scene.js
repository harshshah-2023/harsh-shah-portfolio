import {
  BoxGeometry,
  BufferGeometry,
  Color,
  CylinderGeometry,
  ExtrudeGeometry,
  Mesh,
  Shape,
  CustomBlending,
  DataTexture,
  FloatType,
  Group,
  LineSegments,
  Matrix4,
  OneFactor,
  PerspectiveCamera,
  Points,
  RGBAFormat,
  Raycaster,
  Scene,
  ShaderMaterial,
  Uint32BufferAttribute,
  Float32BufferAttribute,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { GROUND, MODELS, SPREAD, gearOutline } from "./architecture";
import { HOME, LAYOUT, NODES, POINTS, STATIONS, STRANDS, createLayouts, onEarth, stationLabel } from "./layouts";

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);
const near = (v, at, width = 1) => clamp(1 - Math.abs(v - at) / width);

const WARM = "#ffb066";
const ICE = "#a9dcff";
const PALE = "#f3e9dc";

/*
 * What each stage shows. `at` is the layout it rests on; tilt, turn and dist
 * frame it; base and accent light it: warm where people decide, cool where
 * the machine works.
 */
const STAGE = {
  top: { at: LAYOUT.cycle, tilt: -0.26, turn: 0.06, dist: 14.7, base: WARM, accent: ICE },
  explore: { at: LAYOUT.brief, tilt: 0.08, turn: -0.42, dist: 13.6, base: WARM, accent: ICE },
  design: { at: LAYOUT.network, tilt: 0.7, turn: -0.5, dist: 15.6, base: ICE, accent: WARM },
  develop: { at: LAYOUT.towers, tilt: 0.42, turn: -0.62, dist: 15.2, base: WARM, accent: PALE },
  test: { at: LAYOUT.towers, tilt: 0.36, turn: 0.55, dist: 15.2, base: ICE, accent: ICE },
  deploy: { at: LAYOUT.earth, tilt: 0.3, turn: 0, dist: 12.6, base: ICE, accent: WARM },
};

/** Laps per second of the light on the opening loop. */
const LAP_SPEED = "0.062";

const VERTEX = /* glsl */ `
precision highp sampler2D;
const float STATIONS[5] = float[5](${STATIONS.map((s) => s.at.toFixed(3)).join(", ")});
uniform sampler2D uLayouts;
uniform float uT, uTime, uCalm, uPulse, uBoost, uScan, uTest, uFault, uFaultLight, uRing, uIntro, uPointer, uSize;
uniform vec3 uRayO, uRayD, uHome;
in float aStrand;
in float aPoint;
in float aSeed;
out float vLight;
out float vAccent;
out float vAlarm;
out float vFlash;

vec4 place(float layout_) {
  return texelFetch(uLayouts, ivec2(int(aPoint), int(layout_) * ${STRANDS} + int(aStrand)), 0);
}
float bump(float d, float w) { return exp(-(d * d) / (w * w)); }
float on(float at, float w) { return clamp(1.0 - abs(uT - at) / w, 0.0, 1.0); }

void main() {
  float u = aPoint / ${(POINTS - 1).toFixed(1)};
  float k = min(floor(uT), ${(LAYOUT.earth - 1).toFixed(1)});
  float f = uT - k;
  vec4 A = place(k);
  vec4 B = place(k + 1.0);

  // The change runs along each thread, so shapes unspool instead of jumping.
  float wait = aSeed * 0.55 + u * 0.45;
  float e = clamp(f * 1.9 - wait * 0.9, 0.0, 1.0);
  e = e * e * e * (e * (e * 6.0 - 15.0) + 10.0);
  vec3 p = mix(A.xyz, B.xyz, e);
  float air = sin(e * 3.14159);
  float ph = aSeed * 6.283 + u * 5.0;
  p += air * 0.75 * vec3(sin(ph + uTime * 0.6), cos(ph * 1.3 + uTime * 0.5), sin(ph * 0.7 - uTime * 0.4));

  float accentA = step(1.5, A.w), accentB = step(1.5, B.w);
  vLight = mix(A.w - 2.0 * accentA, B.w - 2.0 * accentB, e) + air * 0.12;
  vAccent = mix(accentA, accentB, e);
  vAlarm = 0.0;
  vFlash = 0.0;

  // Nothing is ever quite still: a slow swell runs through every shape.
  float loop = on(${LAYOUT.cycle}.0, 1.0);
  float soft = max(max(loop * 0.3, on(${LAYOUT.tangle}.0, 1.0) * 1.8), on(${LAYOUT.brief}.0, 1.0));
  // The diagram stands still, so its outlines stay on their solids.
  float net = on(${LAYOUT.network}.0, 0.6);
  float swell = uCalm * (1.0 - smoothstep(0.5, 0.95, net)) * (0.012 + 0.085 * soft);
  p += swell * vec3(
    sin(p.y * 1.7 + uTime * 0.7),
    sin(p.x * 1.4 + uTime * 0.9),
    2.2 * sin(p.x * 1.1 + p.y * 0.8 - uTime * 1.1));

  // One piece of work travels the loop; each gate lights as it goes through.
  if (loop > 0.0) {
    float lead = fract(uTime * ${LAP_SPEED});
    float behind = fract(lead - u);
    float ahead = fract(u - lead);
    float comet = exp(-behind * 26.0) + exp(-ahead * 160.0);
    if (aStrand < 96.0) vFlash += loop * uCalm * comet * 0.85;
    else if (aStrand < 116.0) {
      float since = fract(lead - STATIONS[int((aStrand - 96.0) / 4.0)]);
      vFlash += loop * uCalm * exp(-since * 22.0) * 1.3;
    }
    // Warm where it is decided, cool where it is built and run.
    vAccent = mix(vAccent, smoothstep(-0.9, 0.9, p.x), loop);
  }

  if (net > 0.0 && aStrand >= 96.0 && mod(aStrand, 4.0) < 3.0) {
    float edge = floor((aStrand - 96.0) / 4.0);
    float head = fract(uTime * 0.32 - edge * 0.21);
    vFlash += net * (0.35 + uCalm) * bump(u - head, 0.06) * 0.55;
    float hop = uPulse * 4.0 - edge;
    if (uPulse >= 0.0 && edge < 4.0) vFlash += net * 4.0 * bump(u - hop, 0.12);
  }
  if (net > 0.0 && uPulse >= 0.0 && aStrand < 96.0) {
    float node = floor(aStrand / 12.0);
    float order = node < 0.5 ? 0.0 : node < 1.5 ? 1.0 : (node > 3.5 && node < 4.5) ? 2.0 : (node > 4.5 && node < 5.5) ? 3.0 : node > 6.5 ? 4.0 : 99.0;
    vFlash += net * 0.9 * bump(uPulse * 4.0 - order, 0.45);
  }

  float built = on(${LAYOUT.towers}.0, 0.8);
  // Work keeps climbing the towers while the stage is open.
  if (built > 0.0 && aStrand < 96.0) vFlash += built * (1.0 - uTest) * 0.7 * bump(fract(uTime * 0.16 + floor(aStrand / 12.0) * 0.17) * 1.5 - mod(aStrand, 12.0) / 12.0 - 0.15, 0.09);
  if (uTest * built > 0.0) {
    vLight = mix(vLight, vLight * (0.45 + 0.75 * smoothstep(-0.15, 0.15, uScan - p.x)), uTest * built);
    vFlash += uTest * built * 1.7 * bump(uScan - p.x, 0.16);
    if (aStrand < 96.0 && floor(aStrand / 12.0) == uFault) {
      float broken = uFaultLight * (1.0 - smoothstep(-0.1, 0.1, uScan - p.x) * step(1.0, uBoost));
      vAlarm = broken;
      p.xz += broken * 0.16 * vec2(sin(uTime * 17.0 + aStrand * 2.0), cos(uTime * 13.0 + aStrand * 3.0));
    }
  }

  float world = on(${LAYOUT.earth}.0, 0.5);
  if (world > 0.0) {
    float d = acos(clamp(dot(normalize(p), uHome), -1.0, 1.0)) / 3.14159;
    float ring = bump(d - uRing, 0.035) * step(0.0, uRing);
    p *= 1.0 + ring * 0.05 * world;
    vFlash += world * ring * (0.25 + vLight) * 1.5;
    vAccent = max(vAccent, world * smoothstep(0.0, 0.05, uRing - d) * (1.0 - smoothstep(0.1, 0.75, uRing - d)) * step(0.0, uRing));
    vFlash += world * bump(d, 0.012) * 2.0;
  }

  // The pointer parts the threads.
  vec3 away = p - uRayO;
  away -= uRayD * dot(away, uRayD);
  float dist = length(away);
  float push = bump(dist, 0.75) * uPointer;
  p += away / max(dist, 0.12) * push * 0.3 * (1.0 - net);
  vFlash += push * 0.28 * vLight;

  // Opening: the strip is drawn out of a point of light.
  float drawn = smoothstep(0.0, 1.0, clamp(uIntro * 1.7 - u * 0.5 - aSeed * 0.2, 0.0, 1.0));
  p *= mix(0.15, 1.0, drawn);
  vLight *= drawn;
  vFlash *= drawn;

  vec4 view = modelViewMatrix * vec4(p, 1.0);
  // Far threads fall away into the dark; this is what gives the lines depth.
  float depth = 1.0 - smoothstep(-4.2, 4.2, view.z - modelViewMatrix[3].z);
  vLight *= mix(1.15, 0.22, depth);
  vFlash *= mix(1.1, 0.35, depth);
  gl_Position = projectionMatrix * view;
  gl_PointSize = uSize * (1.0 + 1.8 * min(vFlash, 1.5)) / -view.z;
}`;

const FRAGMENT = /* glsl */ `
uniform vec3 uBase, uAccent;
uniform float uGain;
in float vLight;
in float vAccent;
in float vAlarm;
in float vFlash;
out vec4 color;
void main() {
  vec3 tint = mix(uBase, uAccent, vAccent);
  tint = mix(tint, vec3(1.0, 0.2, 0.12), vAlarm);
  float light = (vLight * (1.0 + vAlarm * 1.5) + vFlash) * uGain;
  #ifdef DOTS
    float r = length(gl_PointCoord - 0.5) * 2.0;
    light *= pow(max(0.0, 1.0 - r), 2.2);
  #endif
  // Alpha 0 with premultiplied output adds light to the page behind.
  color = vec4(mix(tint, vec3(1.0, 0.97, 0.92), clamp(vFlash * 0.35, 0.0, 0.7)) * light, 0.0);
}`;

const SOLID_VERTEX = /* glsl */ `
uniform float uRise, uPulse;
in float aNode;
out vec3 vNormal_;
out float vUp;
out float vAgent;
out float vHit;
void main() {
  vec3 p = position;
  p.y = mix(${GROUND.toFixed(2)}, p.y, uRise);
  vNormal_ = normalize(normalMatrix * normal);
  vUp = position.y - ${GROUND.toFixed(2)};
  vAgent = step(3.5, aNode) * step(aNode, 4.5);
  float order = aNode < 0.5 ? 0.0 : aNode < 1.5 ? 1.0 : vAgent > 0.5 ? 2.0 : (aNode > 4.5 && aNode < 5.5) ? 3.0 : aNode > 6.5 ? 4.0 : 99.0;
  float d = uPulse * 4.0 - order;
  vHit = uPulse >= 0.0 ? exp(-d * d / 0.2) : 0.0;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;

const SOLID_FRAGMENT = /* glsl */ `
uniform vec3 uBase, uAccent;
uniform float uRise;
in vec3 vNormal_;
in float vUp;
in float vAgent;
in float vHit;
out vec4 color;
void main() {
  vec3 n = normalize(vNormal_);
  vec3 tint = mix(uBase, uAccent, vAgent);
  // A lamp up and to the left, and a cool edge where faces turn away.
  float lamp = max(0.0, dot(n, normalize(vec3(-0.35, 0.8, 0.5))));
  float rim = pow(1.0 - abs(n.z), 3.0);
  float light = 0.035 + 0.15 * lamp * lamp + 0.07 * rim + 0.05 * smoothstep(0.0, 1.0, vUp) + 0.28 * vHit;
  color = vec4(tint * light, 0.9) * smoothstep(0.0, 0.35, uRise);
}`;

/** The dark glass inside the Design stage's outlines, as one mesh. */
function createSolids() {
  const skin = 0.008; // kept just inside the outlines
  const build = {
    box: (s) => new BoxGeometry((s.hx - skin) * 2, s.h - skin, (s.hz - skin) * 2).translate(s.x, s.y + s.h / 2, s.z),
    disc: (s) => new CylinderGeometry(s.r - skin, s.r - skin, s.h - skin, 48).translate(s.x, s.y + s.h / 2, s.z),
    pipe: (s) => new CylinderGeometry(s.r - skin, s.r - skin, s.h - skin, 40).rotateZ(Math.PI / 2).translate(s.x, s.y, s.z),
    gear: (s) =>
      new ExtrudeGeometry(new Shape(gearOutline(s.r - skin, s.teeth).map(([x, y]) => new Vector2(x, y))), { depth: s.h - skin, bevelEnabled: false })
        .rotateX(Math.PI / 2)
        .translate(s.x, s.y + s.h - skin, s.z),
  };
  const parts = MODELS.flatMap(({ solids }, n) =>
    solids.map((solid) => {
      const made = build[solid.kind](solid);
      const part = made.index ? made.toNonIndexed() : made;
      part.deleteAttribute("uv");
      part.translate(NODES[n].at[0] * SPREAD, GROUND, NODES[n].at[1] * SPREAD);
      part.setAttribute("aNode", new Float32BufferAttribute(new Float32Array(part.attributes.position.count).fill(n), 1));
      return part;
    })
  );
  const merged = mergeGeometries(parts);
  parts.forEach((part) => part.dispose());
  return merged;
}

export function createScene(canvas, { reducedMotion = false, onStatus = () => {}, onLabels = () => {}, onStations = () => {} } = {}) {
  const small = window.matchMedia("(max-width: 767px)").matches;
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 0);
  let ratio = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(ratio);

  const scene = new Scene();
  const camera = new PerspectiveCamera(33, 1, 0.1, 80);
  const world = new Group();
  scene.add(world);

  /* ---------- threads ---------- */
  const { data, count } = createLayouts();
  const layouts = new DataTexture(data, POINTS, STRANDS * count, RGBAFormat, FloatType);
  layouts.needsUpdate = true;

  const total = STRANDS * POINTS;
  const strand = new Float32Array(total);
  const point = new Float32Array(total);
  const seeds = new Float32Array(total);
  const index = new Uint32Array(STRANDS * (POINTS - 1) * 2);
  for (let s = 0, n = 0; s < STRANDS; s++) {
    for (let i = 0; i < POINTS; i++) {
      const at = s * POINTS + i;
      strand[at] = s;
      point[at] = i;
      seeds[at] = (s * 0.618034) % 1;
      if (i < POINTS - 1) {
        index[n++] = at;
        index[n++] = at + 1;
      }
    }
  }
  const lineGeometry = new BufferGeometry();
  const attributes = {
    position: new Float32BufferAttribute(new Float32Array(total * 3), 3),
    aStrand: new Float32BufferAttribute(strand, 1),
    aPoint: new Float32BufferAttribute(point, 1),
    aSeed: new Float32BufferAttribute(seeds, 1),
  };
  const dotGeometry = new BufferGeometry();
  for (const [name, attribute] of Object.entries(attributes)) {
    lineGeometry.setAttribute(name, attribute);
    dotGeometry.setAttribute(name, attribute);
  }
  lineGeometry.setIndex(new Uint32BufferAttribute(index, 1));

  const uniforms = {
    uLayouts: { value: layouts },
    uT: { value: 0 },
    uTime: { value: 0 },
    uCalm: { value: reducedMotion ? 0 : 1 },
    uPulse: { value: -1 },
    uBoost: { value: 0 },
    uScan: { value: -5 },
    uTest: { value: 0 },
    uFault: { value: -1 },
    uFaultLight: { value: 0 },
    uRing: { value: -1 },
    uIntro: { value: reducedMotion ? 1 : 0 },
    uPointer: { value: 0 },
    uRayO: { value: new Vector3() },
    uRayD: { value: new Vector3(0, 0, -1) },
    uHome: { value: new Vector3(...onEarth(HOME.lat, HOME.lon, 1)) },
    uSize: { value: 1 },
    uBase: { value: new Color(WARM) },
    uAccent: { value: new Color(PALE) },
  };
  const material = (gain, defines = {}) =>
    new ShaderMaterial({
      glslVersion: "300 es",
      uniforms: { ...uniforms, uGain: { value: gain } },
      defines,
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: CustomBlending,
      blendSrc: OneFactor,
      blendDst: OneFactor,
    });
  const lines = new LineSegments(lineGeometry, material(0.62));
  const dots = new Points(dotGeometry, material(0.34, { DOTS: "" }));
  lines.frustumCulled = false;
  dots.frustumCulled = false;
  const rise = { value: 0 };
  const solids = new Mesh(
    createSolids(),
    new ShaderMaterial({
      glslVersion: "300 es",
      uniforms: { uBase: uniforms.uBase, uAccent: uniforms.uAccent, uPulse: uniforms.uPulse, uRise: rise },
      vertexShader: SOLID_VERTEX,
      fragmentShader: SOLID_FRAGMENT,
      transparent: true,
      premultipliedAlpha: true,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 2,
    })
  );
  solids.renderOrder = -1; // drawn first, so the outlines are tested against it
  world.add(solids, lines, dots);

  /* ---------- state ---------- */
  let stage = "top";
  let stageClock = 0;
  let clock = 0;
  const pose = { ...STAGE.top, side: 0, test: 0 };
  let speed = 0;
  let sideTarget = 0;
  let drag = 0;
  let dragVelocity = 0;
  let dragging = false;
  let spin = 0;
  let width = 1;
  let height = 1;
  const run = { tangle: -1, request: -1, rebuild: -1, fault: -1, ring: -1 };
  let announceRing = false;

  const pointer = new Vector2(9, 9);
  const pointerTarget = new Vector2(9, 9);
  const ray = new Raycaster();
  const inverse = new Matrix4();
  const v = new Vector3();
  const goalColor = new Color();
  const projected = NODES.map(() => ({ x: 0, y: 0 }));
  const stations = STATIONS.map(({ at }) => ({ at, place: stationLabel(at), x: 0, y: 0, lit: 0 }));

  function resize() {
    if (!canvas.clientWidth || !canvas.clientHeight) return;
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    uniforms.uSize.value = height * ratio * (small ? 0.075 : 0.062);
  }

  /** The layout this moment calls for. Stages move by themselves, not by scroll. */
  function destination() {
    if (stage === "explore") {
      if (run.tangle >= 0) return run.tangle < 1.8 ? LAYOUT.tangle : LAYOUT.brief;
      // Untidy for a moment, then combed straight; it drifts loose again later.
      return stageClock % 13 < 2.6 || reducedMotion ? (reducedMotion ? LAYOUT.brief : LAYOUT.tangle) : LAYOUT.brief;
    }
    if (stage === "develop" && run.rebuild >= 0 && run.rebuild < 1.7) return LAYOUT.network;
    return STAGE[stage].at;
  }

  function advance(dt) {
    const length = { tangle: 4.4, request: 3, rebuild: 4.4, fault: 5.2, ring: 3.6 };
    for (const key of Object.keys(run)) {
      if (run[key] < 0) continue;
      const before = run[key];
      run[key] += dt;
      if (key === "fault" && before < 1.7 && run.fault >= 1.7) onStatus("The next pass is on its way.");
      if (run[key] < length[key]) continue;
      run[key] = -1;
      if (key === "tangle") onStatus("Combed back into a brief.");
      if (key === "request") onStatus("Answered: Client, API, Agent, Tools, Database.");
      if (key === "rebuild") onStatus("Built again from the same design.");
      if (key === "fault") onStatus("Found and fixed. All clear.");
      if (key === "ring" && announceRing) {
        announceRing = false;
        onStatus("Live everywhere.");
      }
    }
    // Production never sleeps: releases keep going out on their own.
    if (stage === "deploy" && uniforms.uT.value > LAYOUT.earth - 0.2 && run.ring < 0 && !reducedMotion && stageClock % 6 > 5.4 - dt * 2) run.ring = 0;
  }

  function render(dt) {
    const step = Math.min(dt, 0.05);
    clock += step;
    stageClock += step;
    advance(step);
    const goal = STAGE[stage];
    const target = destination();

    // A critically damped spring: starts gently, always arrives, never snaps.
    if (reducedMotion) uniforms.uT.value = target;
    else {
      const stiffness = 2.5;
      const gap = uniforms.uT.value - target;
      const pull = (speed + stiffness * gap) * step;
      const decay = Math.exp(-stiffness * step);
      speed = (speed - stiffness * pull) * decay;
      uniforms.uT.value = clamp(target + (gap + pull) * decay, 0, LAYOUT.earth);
    }
    const t = uniforms.uT.value;
    const follow = reducedMotion ? 1 : 1 - Math.exp(-step * 1.9);
    for (const key of ["tilt", "turn", "dist"]) pose[key] = lerp(pose[key], goal[key], follow);
    pose.side = lerp(pose.side, sideTarget, follow);
    pose.test = lerp(pose.test, stage === "test" ? 1 : 0, reducedMotion ? 1 : 1 - Math.exp(-step * 3));
    uniforms.uBase.value.lerp(goalColor.set(goal.base), follow);
    uniforms.uAccent.value.lerp(goalColor.set(goal.accent), follow);

    // The glass rises inside the outlines once they have nearly landed.
    rise.value = ease(clamp((near(t, LAYOUT.network, 0.14) - 0.15) / 0.8));
    solids.visible = rise.value > 0;
    uniforms.uTime.value = clock;
    uniforms.uTest.value = pose.test;
    if (!reducedMotion) uniforms.uIntro.value = Math.min(1, uniforms.uIntro.value + step / 2.6);
    uniforms.uPulse.value = run.request >= 0 ? run.request / 2.4 : -1;
    uniforms.uRing.value = run.ring >= 0 ? (run.ring / 3.6) * 1.75 : -1;
    uniforms.uFaultLight.value = run.fault >= 0 ? clamp(run.fault * 3) * clamp((5.2 - run.fault) * 3) : 0;
    uniforms.uBoost.value = run.fault >= 1.7 ? 1 : 0;
    // The scan breathes back and forth; a fault gets its own full pass.
    if (reducedMotion) uniforms.uScan.value = 9;
    else if (run.fault >= 0) uniforms.uScan.value = run.fault < 1.7 ? 9 : lerp(-4.6, 4.8, ease(clamp((run.fault - 1.7) / 3)));
    else uniforms.uScan.value = -Math.cos((stageClock / 7) * Math.PI) * 4.6;

    /* framing */
    const live = near(t, LAYOUT.earth, 0.6);
    const loop = near(t, LAYOUT.cycle);
    if (!dragging) {
      drag += dragVelocity * step;
      dragVelocity *= Math.exp(-step * 2.4);
      if (live < 0.5) drag *= Math.exp(-step * 0.6);
      if (!reducedMotion) spin += step * 0.11 * live;
    }
    if (live === 0) spin = 0;
    const sway = reducedMotion ? 0 : Math.sin(clock * 0.24) * 0.16 * (1 - live);
    const face = (-(HOME.lon * Math.PI) / 180 - 0.3) * ease(clamp(t - LAYOUT.towers));
    uniforms.uPointer.value = reducedMotion ? 0 : lerp(uniforms.uPointer.value, pointerTarget.x < 5 ? 1 : 0, 1 - Math.exp(-step * 4));
    if (pointerTarget.x < 5) {
      if (pointer.x > 5) pointer.copy(pointerTarget);
      pointer.lerp(pointerTarget, 1 - Math.exp(-step * 6));
    }
    const lean = uniforms.uPointer.value;
    world.rotation.set(
      pose.tilt - (lean ? pointer.y * 0.09 * lean : 0) + (reducedMotion ? 0 : Math.sin(clock * 0.31) * 0.05 * loop),
      pose.turn + sway + drag + face + spin + (lean ? pointer.x * 0.13 * lean : 0),
      width / height < 0.95 ? 0.5 * loop : 0
    );

    const portrait = width / height < 0.95;
    const fit = portrait ? clamp(0.86 / camera.aspect, 1, 2) : clamp(1.5 / camera.aspect, 1, 1.4);
    camera.position.set(0, 0, pose.dist * fit * (portrait ? 1 + 0.12 * loop + 0.16 * near(t, LAYOUT.network) : 1));
    const raise = portrait ? 0.2 + 0.045 * loop : 0.14 * loop + 0.05 * near(t, LAYOUT.network);
    camera.setViewOffset(width, height, portrait ? 0 : -width * pose.side * 0.215, height * raise, width, height);
    world.updateMatrixWorld(true);
    camera.updateMatrixWorld(true);

    if (pointer.x < 5) {
      ray.setFromCamera(pointer, camera);
      inverse.copy(world.matrixWorld).invert();
      uniforms.uRayO.value.copy(ray.ray.origin).applyMatrix4(inverse);
      uniforms.uRayD.value.copy(ray.ray.direction).transformDirection(inverse);
    }

    const labels = stage === "design" ? clamp(near(t, LAYOUT.network, 0.25) * 2) : 0;
    if (labels) {
      NODES.forEach((node, n) => {
        v.set(node.at[0] * SPREAD, GROUND + (node.below ? 0 : node.top + 0.1), node.at[1] * SPREAD + (node.below ? 0.72 : 0)).applyMatrix4(world.matrixWorld).project(camera);
        projected[n].x = ((v.x + 1) / 2) * width;
        projected[n].y = ((1 - v.y) / 2) * height + (node.below ? 4 : -8);
        projected[n].below = node.below;
      });
    }
    onLabels(labels, projected);
    const named = stage === "top" ? clamp(near(t, LAYOUT.cycle, 0.2) * 1.5) * clamp(uniforms.uIntro.value * 3 - 2) : 0;
    if (named) {
      const lead = reducedMotion ? 0 : (clock * Number(LAP_SPEED)) % 1;
      for (const station of stations) {
        v.set(...station.place).applyMatrix4(world.matrixWorld).project(camera);
        station.x = ((v.x + 1) / 2) * width;
        station.y = ((1 - v.y) / 2) * height;
        station.lit = reducedMotion ? 1 : Math.exp(-((lead - station.at + 1) % 1) * 9);
      }
    }
    onStations(named, stations);
    renderer.render(scene, camera);
  }

  /* ---------- loop, with a quality governor ---------- */
  let frame = 0;
  let last = 0;
  let playing = false;
  let slow = 0;
  let samples = 0;
  function tick(now) {
    frame = requestAnimationFrame(tick);
    const dt = (now - last) / 1000;
    last = now;
    if (dt > 0.25) return; // a tab switch, not a frame rate
    render(dt);
    samples += 1;
    slow += dt > 0.026 ? 1 : 0;
    if (samples < 50) return;
    if (slow > 25) {
      if (ratio > 1) {
        ratio = Math.max(1, ratio - 0.5);
        renderer.setPixelRatio(ratio);
        resize();
      } else dots.visible = false;
    }
    samples = 0;
    slow = 0;
  }

  /* ---------- dragging ---------- */
  let dragX = 0;
  let dragTime = 0;
  const onDown = (e) => {
    if (e.button) return;
    dragging = true;
    dragX = e.clientX;
    dragTime = e.timeStamp;
    dragVelocity = 0;
    canvas.setPointerCapture?.(e.pointerId);
    canvas.dataset.dragging = "";
  };
  const onDrag = (e) => {
    if (!dragging) return;
    const delta = (e.clientX - dragX) * 0.006;
    const dt = Math.max(0.008, (e.timeStamp - dragTime) / 1000);
    drag += delta;
    dragVelocity = reducedMotion ? 0 : lerp(dragVelocity, clamp(delta / dt, -4, 4), 0.4);
    dragX = e.clientX;
    dragTime = e.timeStamp;
    if (reducedMotion) render(0.016);
  };
  const onUp = () => {
    dragging = false;
    delete canvas.dataset.dragging;
  };
  const listeners = { pointerdown: onDown, pointermove: onDrag, pointerup: onUp, pointercancel: onUp };
  for (const [type, fn] of Object.entries(listeners)) canvas.addEventListener(type, fn);

  const ACTIONS = {
    explore: ["tangle", () => "Everything at once, again."],
    design: ["request", () => "Request on its way."],
    develop: ["rebuild", () => "Unwinding it to the design."],
    test: [
      "fault",
      () => {
        uniforms.uFault.value = Math.floor(Math.random() * NODES.length);
        return `${NODES[uniforms.uFault.value].label} is broken.`;
      },
    ],
    deploy: [
      "ring",
      () => {
        announceRing = true;
        return "Rolling out from Mumbai.";
      },
    ],
  };

  resize();
  renderer.compile(scene, camera);

  return {
    resize() {
      resize();
      if (!playing) render(0.016);
    },
    /** Point the scene at a stage; it travels there in its own time. */
    setStage(key, side) {
      sideTarget = side;
      if (key === stage) return;
      stage = key;
      stageClock = 0;
      for (const name of Object.keys(run)) run[name] = -1;
      if (reducedMotion) render(0.016);
    },
    /** Skip the journey, for a page opened part-way down. */
    settle() {
      uniforms.uT.value = STAGE[stage].at;
      Object.assign(pose, STAGE[stage], { side: sideTarget });
      uniforms.uBase.value.set(STAGE[stage].base);
      uniforms.uAccent.value.set(STAGE[stage].accent);
    },
    setPointer(x, y) {
      pointerTarget.set(x, y);
    },
    /** Runs a stage's interaction, unless it is already playing. */
    act(key) {
      const [name, start] = ACTIONS[key] ?? [];
      if (reducedMotion || !name || (run[name] >= 0 && name !== "ring")) return;
      run[name] = 0;
      onStatus(start());
    },
    play() {
      if (playing) return;
      if (reducedMotion) {
        render(0.016);
        return;
      }
      playing = true;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    },
    pause() {
      playing = false;
      cancelAnimationFrame(frame);
    },
    dispose() {
      cancelAnimationFrame(frame);
      for (const [type, fn] of Object.entries(listeners)) canvas.removeEventListener(type, fn);
      for (const object of [solids, lines, dots]) {
        object.geometry.dispose();
        object.material.dispose();
      }
      layouts.dispose();
      renderer.dispose();
    },
  };
}
