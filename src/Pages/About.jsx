import { Link } from "react-router-dom";
import { FaGithub, FaLinkedin, FaEnvelope } from "react-icons/fa";
import { SiNextdotjs, SiMongodb, SiDocker, SiKubernetes, SiTensorflow, SiTailwindcss } from "react-icons/si";
import ProfilePic from "../assets/ProfilePic-840.webp";
import AutoplantLogo from "../assets/autoplant-logo.svg";
import WhatIDo from "../Components/About/WhatIDo";


/*
  Work history. Dates are "YYYY-MM"; end: null means current. Tenure is
  derived from the dates so it never goes stale.
*/
const EXPERIENCE = [
  {
    company: "Autoplant System India Pvt. Ltd.",
    logo: { src: AutoplantLogo, width: 142, height: 35 },
    terms: "Full-time · On-site",
    start: "2026-04",
    end: null,
    roles: [
      {
        title: "Agentic AI – Python Developer",
        start: "2026-11",
        end: null,
        location: "Mumbai, Maharashtra",
        note: "Building LLM agents in Python that plan, call tools and verify their own output before it reaches a user.",
      },
      {
        title: "Python Developer",
        start: "2026-04",
        end: null,
        location: "Navi Mumbai, Maharashtra",
        note: "Software engineer, end to end: owning a Field Operations Management System from requirements and architecture to production.",
        skills: ["Python", "Artificial Intelligence"],
      },
    ],
  },
  {
    company: "AB Enterprise",
    terms: "Full-time · On-site",
    start: "2025-05",
    end: "2026-03",
    roles: [
      {
        title: "Software Engineer",
        start: "2025-05",
        end: "2026-03",
        location: "Mumbai, Maharashtra",
        skills: ["Python", "JavaScript"],
      },
    ],
  },
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function parseYm(ym) {
  if (!ym) {
    const now = new Date();
    return [now.getFullYear(), now.getMonth() + 1];
  }
  const [y, m] = ym.split("-").map(Number);
  return [y, m];
}

function formatYm(ym) {
  if (!ym) return "Present";
  const [y, m] = parseYm(ym);
  return `${MONTHS[m - 1]} ${y}`;
}

/* Inclusive month count, the way LinkedIn counts it (Apr–Dec = 9 mos). */
function tenure(start, end) {
  const [sy, sm] = parseYm(start);
  const [ey, em] = parseYm(end);
  const total = Math.max(1, (ey - sy) * 12 + (em - sm) + 1);
  const yrs = Math.floor(total / 12);
  const mos = total % 12;
  const parts = [];
  if (yrs) parts.push(`${yrs} yr${yrs > 1 ? "s" : ""}`);
  if (mos) parts.push(`${mos} mo${mos > 1 ? "s" : ""}`);
  return parts.join(" ");
}

export default function About() {
  return (
    <div className="min-h-screen w-full bg-ink-900 font-sans overflow-x-hidden">

      {/* ================= HERO SECTION ================= */}
      <section className="w-full min-h-screen flex flex-col md:flex-row items-center justify-center gap-16 px-6 sm:px-8 md:px-16 lg:px-24 py-32 relative">

        {/* radial glow */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(70,135,145,0.10)_0%,_transparent_70%)]"></div>

        {/* ================= IMAGE (Responsive) ================= */}
       <div className="relative w-[280px] sm:w-[360px] md:w-[420px] h-[380px] sm:h-[480px] md:h-[540px] rounded-2xl overflow-hidden ring-1 ring-white/[0.08] shadow-e4 group">

  {/*
    Above the fold, so it loads eagerly at high priority (it was lazy before,
    which delayed the LCP). The old `blur-sm group-hover:blur-0` left the photo
    permanently blurred on touch devices, where there is no hover - the blur is
    now only applied where hover actually exists.
  */}
  <img
    src={ProfilePic}
    width={840}
    height={828}
    loading="eager"
    fetchpriority="high"
    decoding="async"
    className="w-full h-full object-cover brightness-[0.9] transition duration-700 ease-soft
               group-hover:brightness-100"
    alt="Portrait of Harsh Shah"
  />

  <div className="absolute inset-0 bg-gradient-to-b from-transparent via-accent-500/10 to-transparent"></div>
</div>


        {/* ================= TEXT ================= */}
        <div className="max-w-xl text-center md:text-left relative">
          <p className="eyebrow mb-4">About Me</p>

          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold">
            Hello, I&apos;m <span className="text-accent-500">Harsh Shah.</span>
          </h1>

          <p className="mt-4 text-lg sm:text-xl text-mist-200 font-light">
            Agentic AI Engineer <span className="text-mist-600">/</span> Python Developer
          </p>

          <div className="mt-6 max-w-measure space-y-4 text-base sm:text-lg text-mist-400">
            <p>
              Most AI demos work once. I build the version that still works on a Monday morning,
              when the input is messy and somebody actually depends on the answer.
            </p>
            <p>
              At <span className="text-mist-100">Autoplant System</span> I write Python agents that plan,
              call real tools and <span className="text-accent-300">check their own work</span> before
              anyone trusts them with a task. Before that I spent a year shipping full-stack features at
              AB Enterprise, which taught me the model is rarely the hard part. The data, the edge cases and
              the person on the other end are.
            </p>
          </div>

          <div className="h-px w-16 bg-accent-500 mt-8 mx-auto md:mx-0 rounded-full"></div>

          {/* ================= SOCIALS ================= */}
          <div className="flex justify-center md:justify-start gap-2 text-xl mt-8">

            <a href="https://github.com/harshshah-2023" target="_blank" rel="noopener noreferrer" aria-label="GitHub profile"
              className="p-3 rounded-lg border border-white/[0.07] bg-white/[0.04] text-mist-400
                         transition duration-200 ease-soft
                         hover:-translate-y-0.5 hover:border-accent-500/40 hover:text-accent-300 hover:shadow-glow">
              <FaGithub />
            </a>

            <a href="https://www.linkedin.com/in/harsh-shah-9848hs" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile"
              className="p-3 rounded-lg border border-white/[0.07] bg-white/[0.04] text-mist-400
                         transition duration-200 ease-soft
                         hover:-translate-y-0.5 hover:border-accent-500/40 hover:text-accent-300 hover:shadow-glow">
              <FaLinkedin />
            </a>

            <a href="mailto:harshshah9848@gmail.com" aria-label="Email Harsh Shah"
              className="p-3 rounded-lg border border-white/[0.07] bg-white/[0.04] text-mist-400
                         transition duration-200 ease-soft
                         hover:-translate-y-0.5 hover:border-accent-500/40 hover:text-accent-300 hover:shadow-glow">
              <FaEnvelope />
            </a>


          </div>

        </div>
      </section>


      {/* ================= EXPERIENCE =================
          Company on the left, roles on a rail on the right. Same hairline
          ledger language as the Services list below. */}
      <section aria-labelledby="experience" className="px-6 md:px-16">
        <div className="max-w-6xl mx-auto">
          <div className="grid gap-6 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:items-end mb-12">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-mist-500">
                <span className="text-accent-400">Experience</span> &nbsp;{formatYm(EXPERIENCE.at(-1).start).split(" ")[1]} – now
              </p>
              <h2 id="experience" className="mt-4 text-4xl sm:text-5xl font-bold text-mist-50">
                Where I&apos;ve <span className="text-accent-500">Worked.</span>
              </h2>
            </div>
            <p className="text-mist-400 text-base sm:text-lg max-w-measure-sm">
              From full-stack features to agents in production, in roughly that order.
            </p>
          </div>

          <ol className="border-t border-edge/[0.08]">
            {EXPERIENCE.map((job) => (
              <li key={job.company}
                className="grid gap-x-12 gap-y-6 py-10 border-b border-edge/[0.08]
                           md:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">

                {/* company */}
                <div>
                  {job.logo && (
                    <img
                      src={job.logo.src}
                      width={job.logo.width}
                      height={job.logo.height}
                      loading="lazy"
                      decoding="async"
                      alt=""
                      aria-hidden="true"
                      className="mb-4 h-6 w-auto"
                    />
                  )}
                  <h3 className="text-xl sm:text-2xl font-semibold text-mist-50">{job.company}</h3>
                  <p className="mt-2 text-sm text-mist-500">{job.terms}</p>
                  <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.16em] text-mist-500 tabular-nums">
                    {formatYm(job.start)} – {formatYm(job.end)}
                    <span className="text-mist-600"> &nbsp;/&nbsp; </span>
                    <span className={job.end ? "text-mist-400" : "text-accent-400"}>{tenure(job.start, job.end)}</span>
                  </p>
                </div>

                {/* roles */}
                <ol className="relative">
                  {job.roles.length > 1 && (
                    <span aria-hidden="true" className="absolute left-[5px] top-3 bottom-3 w-px bg-edge/[0.12]" />
                  )}
                  {job.roles.map((r, i) => (
                    <li key={r.title} className={`relative pl-8 ${i > 0 ? "mt-10" : ""}`}>
                      <span aria-hidden="true"
                        className={`absolute left-0 top-[9px] h-[11px] w-[11px] rounded-full border
                                    ${!r.end && i === 0
                                      ? "bg-accent-500 border-accent-500 shadow-[0_0_0_4px_rgba(70,135,145,0.18)]"
                                      : "bg-ink-900 border-mist-600"}`} />

                      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                        <h4 className="text-lg sm:text-xl font-medium text-mist-100">{r.title}</h4>
                        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-mist-500 tabular-nums">
                          {formatYm(r.start)} – {r.end ? formatYm(r.end) : <span className="text-accent-400">Present</span>}
                          <span className="text-mist-600"> · </span>{tenure(r.start, r.end)}
                        </p>
                      </div>
                      <p className="mt-1 text-sm text-mist-500">{r.location}, India</p>

                      {r.note && (
                        <p className="mt-3 max-w-measure-sm text-sm sm:text-base text-mist-400">{r.note}</p>
                      )}

                      {r.skills && (
                        <p className="mt-3 font-mono text-[11px] text-mist-500">
                          {r.skills.join("  ·  ")}
                        </p>
                      )}
                    </li>
                  ))}
                </ol>
              </li>
            ))}
          </ol>
        </div>
      </section>


      <WhatIDo />


      {/* ================= TECH STACK ================= */}
      <section className="mt-32 text-center px-6">
        <h3 className="text-3xl sm:text-4xl font-bold">Tech Stack</h3>
        <p className="text-mist-400 mt-4 mb-16 text-sm sm:text-base">Tools I use to build production systems</p>

        <div className="flex flex-wrap justify-center gap-8 text-4xl text-mist-500">
          <SiNextdotjs className="transition duration-200 ease-soft hover:-translate-y-0.5 hover:text-accent-400" />
          <SiMongodb className="transition duration-200 ease-soft hover:-translate-y-0.5 hover:text-accent-400" />
          <SiDocker className="transition duration-200 ease-soft hover:-translate-y-0.5 hover:text-accent-400" />
          <SiKubernetes className="transition duration-200 ease-soft hover:-translate-y-0.5 hover:text-accent-400" />
          <SiTensorflow className="transition duration-200 ease-soft hover:-translate-y-0.5 hover:text-accent-400" />
          <SiTailwindcss className="transition duration-200 ease-soft hover:-translate-y-0.5 hover:text-accent-400" />
        </div>
      </section>


      {/* ================= CTA ================= */}
      <div className="text-center my-32">
        <Link
          to="/contact"
          className="inline-block px-8 py-4 rounded-lg bg-accent-500 text-ink-950 font-semibold text-base
                     shadow-glow transition duration-200 ease-soft
                     hover:-translate-y-0.5 hover:bg-accent-400 hover:shadow-glow-lg"
        >
          ⚡ Contact Me
        </Link>
      </div>

    </div>
  );
}
