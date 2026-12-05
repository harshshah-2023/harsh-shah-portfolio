import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

/*
  Home § 03 — Disciplines.
  A ranked index (left) drives a "spec sheet" (right). Each discipline has its
  own working loop, drawn as a small circuit with a signal travelling round it.
  CSS/SVG only: the home page stays free of animation libraries.
*/

const DISCIPLINES = [
  {
    key: "agentic",
    name: "Agentic AI Engineering",
    short: "Agentic AI",
    tag: "Primary focus",
    thesis:
      "Systems where models plan, call tools and check their own work, built with the same rigour as any production service.",
    loop: ["Perceive", "Plan", "Act", "Reflect"],
    core: "agent",
    stack: [
      { label: "Orchestration", items: ["Multi-agent workflows", "Tool / function calling", "MCP servers", "Planning & memory"] },
      { label: "Grounding", items: ["RAG pipelines", "Vector databases", "Structured outputs", "Context engineering"] },
      { label: "Reliability", items: ["Evals & regression suites", "Guardrails", "Tracing & cost control", "Human-in-the-loop"] },
    ],
    work: [
      {
        name: "Enterprise AI Assistant Platform",
        desc: "Scalable AI assistant integrating multiple LLMs with enterprise data sources and custom fine-tuning.",
        tech: ["LLM Fine-tuning", "Vector Embeddings", "RAG Architecture", "API Gateway"],
      },
      {
        name: "Predictive Analytics System",
        desc: "End-to-end ML pipeline for real-time predictions with automated retraining and model versioning.",
        tech: ["TensorFlow", "MLflow", "Real-time Inference", "Model Monitoring"],
      },
    ],
  },
  {
    key: "software",
    name: "Software Engineering",
    short: "Software",
    thesis:
      "Clear boundaries, boring interfaces and tests that catch real regressions: code the next engineer can change safely.",
    loop: ["Specify", "Design", "Build", "Verify"],
    core: "code",
    stack: [
      { label: "Design", items: ["System design", "Domain modeling", "API contracts", "Distributed systems"] },
      { label: "Quality", items: ["Integration testing", "Code review", "Static analysis", "Refactoring"] },
      { label: "Reliability", items: ["SLI / SLO definition", "Error budgets", "Incident response", "Capacity planning"] },
    ],
    work: [
      {
        name: "Platform Engineering Initiative",
        desc: "Internal developer platform that cut deployment time from days to minutes, with automated security compliance.",
        tech: ["Kubernetes", "ArgoCD", "Prometheus Stack", "Service Mesh"],
      },
      {
        name: "SRE Implementation",
        desc: "Established SRE practices that took system reliability from 95% to 99.95% with defined error budgets.",
        tech: ["SLI/SLO Definition", "Error Budgets", "Chaos Engineering", "Capacity Planning"],
      },
    ],
  },
  {
    key: "product",
    name: "Product Engineering",
    short: "Product",
    thesis:
      "Owning the outcome, not just the ticket: from a user's problem to a shipped feature, and the numbers that say whether it worked.",
    loop: ["Discover", "Prototype", "Ship", "Measure"],
    core: "user",
    stack: [
      { label: "Discovery", items: ["Problem framing", "Scoping MVPs", "Trade-off decisions", "Technical specs"] },
      { label: "Delivery", items: ["Feature flags", "Iterative releases", "Design-system UI", "Accessibility"] },
      { label: "Feedback", items: ["Product analytics", "A/B testing", "Performance budgets", "Error monitoring"] },
    ],
    work: [
      {
        name: "B2B SaaS Platform",
        desc: "Performant dashboard with real-time collaboration features and an automated reporting system.",
        tech: ["Next.js 14", "TypeScript", "PostgreSQL", "WebSocket"],
      },
    ],
  },
  {
    key: "fullstack",
    name: "Full Stack Engineering",
    short: "Full Stack",
    thesis:
      "One owner from pixel to query, so the interface, the API and the data model are designed together rather than negotiated.",
    loop: ["Interface", "API", "Data", "Edge"],
    core: "app",
    stack: [
      { label: "Frontend", items: ["React 18+", "Next.js 14", "TypeScript", "Performance optimization"] },
      { label: "Backend", items: ["Node.js microservices", "GraphQL / REST APIs", "AuthN / AuthZ", "API security"] },
      { label: "Data", items: ["PostgreSQL", "MongoDB", "Redis caching", "Database design"] },
    ],
    work: [
      {
        name: "Enterprise E-Commerce Platform",
        desc: "Scalable platform handling 10k+ concurrent users with an optimized checkout flow and inventory management.",
        tech: ["React", "Node.js Microservices", "Payment Integration", "Real-time Analytics"],
      },
    ],
  },
  {
    key: "cloud",
    name: "Cloud Engineering",
    short: "Cloud",
    thesis:
      "Infrastructure as reviewed code: reproducible environments, sensible defaults for cost and security, and nothing configured by hand.",
    loop: ["Provision", "Deploy", "Scale", "Observe"],
    core: "infra",
    stack: [
      { label: "Architecture", items: ["AWS", "Multi-region deployments", "Infrastructure as Code", "Cloud security"] },
      { label: "Compute", items: ["Serverless (Lambda)", "ECS / EKS", "Auto-scaling", "Cost optimization"] },
      { label: "Delivery", items: ["GitOps workflows", "CI/CD pipelines", "Docker", "Distributed tracing"] },
    ],
    work: [
      {
        name: "Multi-Cloud Migration Strategy",
        desc: "Led migration of a legacy monolith to cloud-native microservices, reaching 99.99% uptime and 60% lower cost.",
        tech: ["AWS", "Terraform", "Kubernetes", "CI/CD Pipeline"],
      },
      {
        name: "Serverless Data Pipeline",
        desc: "Event-driven architecture processing 1M+ daily events with real-time analytics.",
        tech: ["AWS Lambda", "Step Functions", "S3", "Event-Driven Architecture"],
      },
    ],
  },
];

const ALSO = ["Platform Engineering", "Machine Learning Systems", "MLOps", "Kubernetes", "Observability"];

const pad = (n) => String(n + 1).padStart(2, "0");

/** True on viewports wide enough for the two-column layout. */
function useWide() {
  const query = "(min-width: 1024px)";
  const get = () => typeof window !== "undefined" && !!window.matchMedia?.(query).matches;
  const [wide, setWide] = useState(get);
  useEffect(() => {
    const mq = window.matchMedia?.(query);
    if (!mq) return undefined;
    const on = () => setWide(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return wide;
}

/*
  The working loop: four stations on a circle, a signal travelling clockwise.
  Each station lights as the signal passes (delay = quarter of the period).
*/
function LoopDiagram({ loop, core }) {
  const cx = 180, cy = 118, r = 70;
  const DUR = 8;
  const nodes = [
    { x: cx, y: cy - r, lx: cx, ly: cy - r - 16, anchor: "middle" },
    { x: cx + r, y: cy, lx: cx + r + 14, ly: cy + 4, anchor: "start" },
    { x: cx, y: cy + r, lx: cx, ly: cy + r + 24, anchor: "middle" },
    { x: cx - r, y: cy, lx: cx - r - 14, ly: cy + 4, anchor: "end" },
  ];
  // Clockwise from the top station.
  const orbit = `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx} ${cy + r} A ${r} ${r} 0 1 1 ${cx} ${cy - r}`;
  // Chevrons at the 45° points between stations, pointing clockwise.
  const chevrons = [45, 135, 225, 315].map((deg) => {
    const rad = ((deg - 90) * Math.PI) / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad), rot: deg };
  });

  return (
    <svg viewBox="0 0 360 236" className="w-full h-auto" role="img"
      aria-label={`Working loop: ${loop.join(", then ")}, and repeat.`}>
      {/* faint construction rings */}
      <circle cx={cx} cy={cy} r={r + 22} className="fill-none stroke-edge/[0.05]" strokeDasharray="2 6" />
      <circle cx={cx} cy={cy} r={r - 26} className="fill-none stroke-edge/[0.06]" />

      {/* the circuit */}
      <path d={orbit} className="fill-none stroke-edge/[0.14]" strokeWidth="1.25" />
      <path d={orbit} className="fill-none stroke-accent-500 disc-flow motion-reduce:hidden"
        strokeWidth="1.5" strokeDasharray="22 418" strokeLinecap="round"
        style={{ animationDuration: `${DUR}s` }} />

      {chevrons.map((c, i) => (
        <path key={i} d="M -3 -4 L 2 0 L -3 4" transform={`translate(${c.x} ${c.y}) rotate(${c.rot})`}
          className="fill-none stroke-mist-500" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
      ))}

      {/* core */}
      <text x={cx} y={cy - 4} textAnchor="middle" className="fill-mist-500 font-mono" fontSize="10" letterSpacing="2">
        CORE
      </text>
      <text x={cx} y={cy + 14} textAnchor="middle" className="fill-mist-50 font-mono" fontSize="18" fontWeight="600">
        {core}()
      </text>

      {/* stations */}
      {nodes.map((n, i) => (
        <g key={loop[i]}>
          <circle cx={n.x} cy={n.y} r="9" className="fill-ink-900 stroke-edge/[0.18]" strokeWidth="1" />
          <circle cx={n.x} cy={n.y} r="4" className="fill-accent-500 disc-node"
            style={{ animationDuration: `${DUR}s`, animationDelay: `${(i * DUR) / 4}s` }} />
          <text x={n.lx} y={n.ly} textAnchor={n.anchor} className="fill-mist-200 font-mono" fontSize="13">
            <tspan className="fill-mist-600">{pad(i)} </tspan>{loop[i]}
          </text>
        </g>
      ))}
    </svg>
  );
}

function Chips({ items }) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {items.map((t) => (
        <li key={t} className="font-mono text-[11px] leading-5 px-2 rounded border border-edge/[0.08] text-mist-400">
          {t}
        </li>
      ))}
    </ul>
  );
}

function SpecSheet({ d, index, id, labelledBy }) {
  return (
    <div id={id} role="tabpanel" aria-labelledby={labelledBy} tabIndex={0}
      className="relative rounded-2xl border border-edge/[0.08] bg-ink-850/60 shadow-e3 overflow-hidden
                 focus:outline-none focus-visible:ring-1 focus-visible:ring-accent-500/60 animate-riseIn">
      {/* sheet header: a spec-plate strip */}
      <div className="flex items-center justify-between gap-4 px-5 sm:px-7 py-3 border-b border-edge/[0.07]
                      font-mono text-[11px] uppercase tracking-[0.16em] text-mist-500">
        <span>Spec / {pad(index)}</span>
        <span className="truncate">{d.short}{d.tag ? ` · ${d.tag}` : ""}</span>
      </div>

      <div className="px-5 sm:px-7 pt-6 pb-7">
        <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,18rem)] md:items-center">
          <div>
            <h3 className="text-2xl sm:text-3xl font-semibold text-mist-50">{d.name}</h3>
            <p className="mt-3 max-w-measure-sm text-mist-300 text-base">{d.thesis}</p>
          </div>
          <div className="max-w-[22rem] w-full mx-auto md:mx-0" key={d.key}>
            <LoopDiagram loop={d.loop} core={d.core} />
          </div>
        </div>

        {/* capability stack */}
        <dl className="mt-8 grid gap-x-6 gap-y-5 sm:grid-cols-3 border-t border-edge/[0.07] pt-6">
          {d.stack.map((g) => (
            <div key={g.label}>
              <dt className="mb-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-accent-400">{g.label}</dt>
              <dd><Chips items={g.items} /></dd>
            </div>
          ))}
        </dl>

        {/* selected work */}
        <div className="mt-8 border-t border-edge/[0.07] pt-6">
          <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.16em] text-mist-500">Selected work</p>
          <ul className="grid gap-4 sm:grid-cols-2">
            {d.work.map((w) => (
              <li key={w.name} className="group rounded-xl border border-edge/[0.07] bg-edge/[0.02] p-4
                                         transition duration-200 ease-soft hover:border-accent-500/40 hover:bg-edge/[0.04]">
                <p className="font-semibold text-mist-100">{w.name}</p>
                <p className="mt-1.5 text-sm text-mist-400">{w.desc}</p>
                <p className="mt-3 font-mono text-[11px] text-mist-500">{w.tech.join("  /  ")}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default function PortfolioSkillsShowcase() {
  const [active, setActive] = useState(0);
  const wide = useWide();
  const tabs = useRef([]);
  const d = DISCIPLINES[active];
  const panelId = "disciplines-panel";

  const onKey = (e) => {
    const n = DISCIPLINES.length;
    const moves = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
    let next = null;
    if (e.key in moves) next = (active + moves[e.key] + n) % n;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = n - 1;
    if (next === null) return;
    e.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };

  const panel = <SpecSheet d={d} index={active} id={panelId} labelledBy={`disc-tab-${d.key}`} />;

  return (
    <section aria-labelledby="disciplines-title"
      className="relative w-full px-6 sm:px-8 md:px-16 py-24 md:py-32 bg-ink-900 overflow-hidden">
      {/* blueprint grid, fading out toward the edges */}
      <div aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-60
                   [background-image:linear-gradient(rgb(var(--edge)/0.035)_1px,transparent_1px),linear-gradient(90deg,rgb(var(--edge)/0.035)_1px,transparent_1px)]
                   [background-size:48px_48px]
                   [mask-image:radial-gradient(ellipse_at_30%_20%,#000_10%,transparent_70%)]" />

      <div className="relative mx-auto max-w-7xl">
        {/* ===== header ===== */}
        <header className="grid gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end mb-14 md:mb-20">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-mist-500">
              <span className="text-accent-400">§ 03</span> &nbsp;Disciplines, ranked by focus
            </p>
            <h2 id="disciplines-title"
              className="mt-5 text-4xl sm:text-5xl lg:text-6xl font-semibold text-mist-50">
              I build agents that act, <span className="text-mist-500">and the software around them that has to keep working.</span>
            </h2>
          </div>
          <p className="text-mist-400 text-base sm:text-lg max-w-measure-sm lg:pb-2">
            Five disciplines, one practice: from system design to production deployment.
            Pick one to see how I work in it, what I reach for, and where I&apos;ve shipped it.
          </p>
        </header>

        {/* ===== index + spec sheet ===== */}
        <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14 items-start">
          <div role="tablist" aria-orientation="vertical" aria-label="Disciplines" onKeyDown={onKey}
            className="border-t border-edge/[0.08]">
            {DISCIPLINES.map((item, i) => {
              const on = i === active;
              return (
                <div key={item.key} className="border-b border-edge/[0.08]">
                  <button
                    ref={(el) => (tabs.current[i] = el)}
                    id={`disc-tab-${item.key}`}
                    type="button" role="tab"
                    aria-selected={on}
                    aria-controls={panelId}
                    tabIndex={on ? 0 : -1}
                    onClick={() => setActive(i)}
                    className={`group relative w-full text-left flex items-baseline gap-4 sm:gap-6 py-5 sm:py-6 pl-4
                                transition duration-200 ease-soft focus:outline-none
                                focus-visible:bg-edge/[0.04]
                                ${on ? "" : "hover:bg-edge/[0.025]"}`}
                  >
                    {/* active rail */}
                    <span aria-hidden="true"
                      className={`absolute left-0 top-3 bottom-3 w-[2px] rounded-full transition duration-300 ease-soft origin-top
                                  ${on ? "bg-accent-500 scale-y-100" : "bg-accent-500 scale-y-0"}`} />
                    <span className={`font-mono text-sm tabular-nums ${on ? "text-accent-400" : "text-mist-600"}`}>
                      {pad(i)}
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className={`block text-xl sm:text-2xl xl:text-3xl font-semibold transition duration-200 ease-soft
                                        ${on ? "text-mist-50 translate-x-1" : "text-mist-500 group-hover:text-mist-200"}`}>
                        {item.name}
                      </span>
                    </span>
                    {item.tag && (
                      <span className="hidden sm:inline-block shrink-0 self-center font-mono text-[10px] uppercase tracking-[0.16em]
                                       px-2 py-1 rounded border border-accent-500/50 text-accent-300">
                        {item.tag}
                      </span>
                    )}
                  </button>
                  {/* narrow screens: the sheet opens under its own row */}
                  {!wide && on && <div className="pb-6">{panel}</div>}
                </div>
              );
            })}

            {/* secondary disciplines */}
            <div className="pt-8">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-mist-500 mb-3">Also fluent in</p>
              <p className="text-mist-400 text-sm leading-7">
                {ALSO.map((a, i) => (
                  <span key={a}>
                    {a}
                    {i < ALSO.length - 1 && <span aria-hidden="true" className="mx-2 text-mist-600">/</span>}
                  </span>
                ))}
              </p>
            </div>
          </div>

          {wide && <div className="lg:sticky lg:top-28">{panel}</div>}
        </div>

        {/* ===== CTA ===== */}
        <div className="mt-16 md:mt-20 flex flex-col sm:flex-row sm:items-center justify-between gap-6
                        border-t border-edge/[0.08] pt-8">
          <p className="text-mist-300 text-lg">Have an agent, a product or a platform that needs building?</p>
          <Link to="/contact"
            className="group inline-flex items-center gap-2 self-start rounded-lg border border-accent-500/60 px-6 py-3
                       text-sm font-semibold text-mist-100 shadow-e2 transition duration-200 ease-soft
                       hover:-translate-y-0.5 hover:bg-accent-500 hover:text-ink-950 hover:shadow-glow-lg">
            Let&apos;s build something together
            <ArrowUpRight size={16} aria-hidden="true"
              className="transition duration-200 ease-soft group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
