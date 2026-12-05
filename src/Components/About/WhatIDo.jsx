import { useEffect, useRef, useState } from "react";

/*
  "What I Do" as a bento of small working artifacts: each discipline is shown
  by the thing it produces (a trace, a test run, a release curve, a stack, a
  pipeline) instead of being described in a sentence.

  Animations only arm on the client, so prerendered / no-JS output shows the
  finished state. They play once, when the grid scrolls into view.
*/

const TRACE = [
  { k: "plan", v: "split request into 3 steps" },
  { k: "tool", v: "search_orders(id: 4821)" },
  { k: "tool", v: 'draft_reply(tone: "brief")' },
  { k: "check", v: "reply matches policy", ok: true },
  { k: "done", v: "3 tool calls · 1.8s", ok: true },
];

function useReveal() {
  const ref = useRef(null);
  const [state, setState] = useState("idle"); // idle (SSR) -> armed -> on
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return;
    setState("armed");
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setState("on");
          io.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, state];
}

function Card({ title, caption, className = "", children, featured, badge }) {
  return (
    <article
      className={`group relative flex flex-col overflow-hidden rounded-2xl border p-6 sm:p-7
                  transition duration-300 ease-soft hover:-translate-y-0.5
                  ${featured
                    ? "border-accent-500/25 bg-ink-850 hover:border-accent-500/45 hover:shadow-glow"
                    : "border-edge/[0.07] bg-ink-850/60 hover:border-edge/[0.14] hover:shadow-e3"} ${className}`}
    >
      {featured && (
        <div aria-hidden="true" className="pointer-events-none absolute -left-24 -top-40 h-80 w-80 rounded-full bg-accent-500/15 blur-3xl" />
      )}
      {badge && (
        <span className="relative mb-4 self-start sm:absolute sm:mb-0 sm:right-7 sm:top-7 rounded-full border border-accent-500/40 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-accent-300">
          {badge}
        </span>
      )}
      <div className={`relative ${badge ? "sm:pr-36" : ""}`}>
        <h3 className={`font-semibold text-mist-50 ${featured ? "text-2xl sm:text-3xl" : "text-lg"}`}>{title}</h3>
        <p className={`mt-1 text-mist-500 ${featured ? "text-base" : "text-sm"}`}>{caption}</p>
      </div>
      <div className={`relative mt-6 flex flex-1 flex-col ${featured ? "justify-between gap-6" : "justify-end"}`}>{children}</div>
    </article>
  );
}

/* ---------- artifacts ---------- */

function AgentTrace() {
  return (
    <div className="rounded-xl border border-edge/[0.07] bg-ink-950/70 font-mono text-[12px] sm:text-[13px] shadow-hairline">
      <div className="flex items-center gap-1.5 border-b border-edge/[0.06] px-4 py-2.5">
        <span className="h-2 w-2 rounded-full bg-mist-600/50" />
        <span className="h-2 w-2 rounded-full bg-mist-600/50" />
        <span className="h-2 w-2 rounded-full bg-mist-600/50" />
        <span className="ml-3 text-[10px] uppercase tracking-[0.16em] text-mist-600">agent.run</span>
      </div>
      <ol className="space-y-2.5 px-4 py-4">
        {TRACE.map((t, i) => (
          <li key={i} className="wid-line flex gap-3" style={{ "--d": `${200 + i * 380}ms` }}>
            <span className={`w-12 shrink-0 ${t.ok ? "text-accent-400" : "text-mist-600"}`}>{t.k}</span>
            <span className={t.k === "done" ? "text-mist-500" : "text-mist-200"}>
              {t.v}
              {t.ok && t.k === "check" && <span className="ml-2 text-accent-400">✓</span>}
            </span>
          </li>
        ))}
        <li aria-hidden="true" className="wid-line flex gap-3" style={{ "--d": `${200 + TRACE.length * 380}ms` }}>
          <span className="w-12 shrink-0 text-accent-400">›</span>
          <span className="wid-caret inline-block h-4 w-2 translate-y-0.5 bg-accent-400/80" />
        </li>
      </ol>
    </div>
  );
}

const SHADES = [0.35, 0.55, 0.8, 0.45, 1, 0.6, 0.3, 0.7];

function TestGrid() {
  return (
    <div>
      <div aria-hidden="true" className="grid grid-cols-[repeat(16,minmax(0,1fr))] gap-1">
        {Array.from({ length: 48 }, (_, i) => (
          <span key={i} className="wid-cell aspect-square rounded-[3px] bg-accent-500"
            style={{ "--d": `${(i % 16) * 35 + Math.floor(i / 16) * 60}ms`, "--o": SHADES[(i * 7 + (i >> 2)) % SHADES.length] }} />
        ))}
      </div>
      <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.14em] text-mist-500">
        <span className="text-accent-400">✓</span> all checks passing
      </p>
    </div>
  );
}

function ReleaseCurve() {
  const pts = [[0, 62], [40, 58], [80, 48], [120, 46], [160, 30], [200, 26], [240, 10]];
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join(" ");
  const marks = [[40, 58, "v1"], [120, 46, "v2"], [240, 10, "v3"]];
  return (
    <svg viewBox="-6 -4 256 80" className="w-full overflow-visible" role="img" aria-label="Usage rising across three releases">
      <defs>
        <linearGradient id="wid-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="rgb(70,135,145)" stopOpacity="0.28" />
          <stop offset="1" stopColor="rgb(70,135,145)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${d} L240 72 L0 72 Z`} fill="url(#wid-area)" className="wid-fade" />
      <path d={d} fill="none" stroke="rgb(var(--accent-400))" strokeWidth="2" strokeLinecap="round"
        strokeLinejoin="round" pathLength="1" className="wid-draw" />
      {marks.map(([x, y, l], i) => (
        <g key={l} className="wid-pop" style={{ "--d": `${500 + i * 350}ms` }}>
          <circle cx={x} cy={y} r="4" fill="rgb(var(--ink-850))" stroke="rgb(var(--accent-400))" strokeWidth="2" />
          <text x={x} y={y - 10} textAnchor="middle" className="fill-mist-500 font-mono text-[9px]">{l}</text>
        </g>
      ))}
    </svg>
  );
}

function StackLayers() {
  const layers = ["React · Next.js", "Node.js API", "Postgres / Mongo"];
  return (
    <div className="space-y-2">
      {layers.map((l, i) => (
        <div key={l} className="wid-slide flex items-center gap-3" style={{ "--d": `${i * 160}ms`, paddingLeft: `${i * 14}px` }}>
          <span className={`h-2 w-2 shrink-0 rounded-full ${i === 0 ? "bg-accent-400" : "bg-mist-600"}`} />
          <span className="flex-1 rounded-lg border border-edge/[0.08] bg-edge/[0.03] px-3 py-2 font-mono text-[11px] text-mist-300">
            {l}
          </span>
        </div>
      ))}
    </div>
  );
}

function Pipeline() {
  const steps = ["commit", "build", "test", "deploy"];
  return (
    <div>
      <div className="relative flex items-center justify-between">
        <span aria-hidden="true" className="absolute left-2 right-2 top-1/2 h-px -translate-y-1/2 bg-edge/[0.1]" />
        <span aria-hidden="true" className="wid-pulse absolute left-2 top-1/2 h-[2px] w-16 -translate-y-1/2 rounded-full bg-gradient-to-r from-transparent via-accent-300 to-transparent shadow-[0_0_12px_rgba(93,164,177,0.8)]" />
        {steps.map((s, i) => (
          <span key={s} className="relative z-10 flex flex-col items-center">
            <span className={`grid h-4 w-4 place-items-center rounded-full border-2 bg-ink-850
                              ${i === steps.length - 1 ? "border-accent-400" : "border-accent-500/60"}`}>
              {i === steps.length - 1 && <span className="h-1.5 w-1.5 rounded-full bg-accent-400" />}
            </span>
          </span>
        ))}
      </div>
      <div className="mt-3 flex justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-mist-500">
        {steps.map((s, i) => (
          <span key={s} className={i === steps.length - 1 ? "text-accent-400" : ""}>{s}</span>
        ))}
      </div>
      <p className="mt-5 flex flex-wrap gap-1.5 font-mono text-[10px] text-mist-500">
        {["AWS", "Docker", "IaC"].map((t) => (
          <span key={t} className="rounded border border-edge/[0.08] px-2 py-1">{t}</span>
        ))}
      </p>
    </div>
  );
}

/* ---------- section ---------- */

export default function WhatIDo() {
  const [ref, state] = useReveal();
  return (
    <section aria-labelledby="what-i-do" className="mt-32 px-6 md:px-16">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
          <h2 id="what-i-do" className="text-4xl sm:text-5xl font-bold text-mist-50">
            What I <span className="text-accent-500">Do.</span>
          </h2>
          <p className="text-base sm:text-lg text-mist-400">
            Agents first. <span className="text-mist-600">Everything else keeps them running.</span>
          </p>
        </div>

        <div ref={ref} data-state={state} className="wid grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Card featured badge="Primary focus" title="Agentic AI Engineering" caption="Agents that plan, act and check their own work."
            className="md:col-span-2 lg:row-span-2">
            <AgentTrace />
            <ul aria-label="Toolkit" className="flex flex-wrap gap-2 font-mono text-[11px] text-mist-400">
              {["Tool calling", "RAG", "Evals", "Guardrails", "Tracing"].map((t) => (
                <li key={t} className="rounded-full border border-edge/[0.08] bg-edge/[0.03] px-3 py-1.5">{t}</li>
              ))}
            </ul>
          </Card>

          <Card title="Software Engineering" caption="Code that stays safe to change.">
            <TestGrid />
          </Card>

          <Card title="Product Engineering" caption="A user's problem, shipped and measured.">
            <ReleaseCurve />
          </Card>

          <Card title="Full Stack" caption="Interface, API and data as one design.">
            <StackLayers />
          </Card>

          <Card title="Cloud Engineering" caption="Infra as code. Cost and security up front." className="md:col-span-1 lg:col-span-2">
            <Pipeline />
          </Card>
        </div>
      </div>
    </section>
  );
}
