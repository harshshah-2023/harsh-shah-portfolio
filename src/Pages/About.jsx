import { ArrowUpRight } from "lucide-react";
import ProfilePic from "../assets/ProfilePic-840.webp";
import AutoplantLogo from "../assets/autoplant-logo.svg";
import WhatIDo from "../Components/About/WhatIDo";
import Disciplines from "../Components/DevOpsWebDevShowcase";
import Quote from "../Components/QuoteSeaction";
import Stretch from "../Components/common/Stretch";
import { CONTACT_EMAIL, SOCIAL } from "../lib/profile";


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
    <div className="overflow-x-clip bg-ink-900">
      <header className="page-top wrap">
        <Stretch as="h1" className="text-page">
          Built to work on <br />Monday morning
        </Stretch>

        <div className="mt-[clamp(2.5rem,6vw,6rem)] grid gap-10 md:grid-cols-12 md:gap-8">
          <div className="overflow-hidden rounded-lg bg-ink-800 md:col-span-5">
            <img
              src={ProfilePic}
              width={840}
              height={828}
              loading="eager"
              {...{ fetchpriority: "high" }}
              decoding="async"
              className="aspect-[5/6] h-full w-full object-cover sepia-[0.35]"
              alt="Portrait of Harsh Shah"
            />
          </div>
          <div className="flex flex-col justify-end md:col-span-6 md:col-start-7">
            <div className="text-lead space-y-6 text-mist-100">
              <p>
                Most AI demos work once. I build the version that still works on a Monday morning, when the input is
                messy and somebody actually depends on the answer.
              </p>
              <p>
                At Autoplant System I write Python agents that plan, call real tools and check their own work before
                anyone trusts them with a task. Before that I spent a year shipping full-stack features at AB
                Enterprise, which taught me the model is rarely the hard part. The data, the edge cases and the person
                on the other end are.
              </p>
            </div>
            <ul className="mt-9 flex flex-wrap gap-x-7 gap-y-2 text-lg">
              {SOCIAL.map((item) => (
                <li key={item.label}>
                  <a href={item.href} target="_blank" rel="noopener noreferrer" className="link-line">
                    {item.label} <ArrowUpRight size={16} aria-hidden="true" className="inline" />
                  </a>
                </li>
              ))}
              <li>
                <a href={`mailto:${CONTACT_EMAIL}`} className="link-line">
                  Email
                </a>
              </li>
            </ul>
          </div>
        </div>
      </header>

      {/* ================= EXPERIENCE =================
          Company on the left, roles on a rail on the right. */}
      <section aria-labelledby="experience" className="page-band">
        <div className="wrap">
          <Stretch id="experience" className="text-title mb-12">
            Where I&apos;ve worked
          </Stretch>

          <ol className="border-t-2 border-mist-50">
            {EXPERIENCE.map((job) => (
              <li key={job.company}
                className="grid gap-x-12 gap-y-6 py-10 border-b border-edge/[0.16]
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
                  <h3 className="text-2xl font-medium text-mist-50">{job.company}</h3>
                  <p className="mt-2 text-sm text-mist-500">{job.terms}</p>
                  <p className="mt-4 text-sm text-mist-400 tabular-nums">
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
                                      ? "bg-accent-500 border-accent-500"
                                      : "bg-ink-900 border-mist-600"}`} />

                      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                        <h4 className="text-xl font-medium text-mist-50">{r.title}</h4>
                        <p className="text-sm text-mist-400 tabular-nums">
                          {formatYm(r.start)} – {r.end ? formatYm(r.end) : <span className="text-accent-400">Present</span>}
                          <span className="text-mist-600"> · </span>{tenure(r.start, r.end)}
                        </p>
                      </div>
                      <p className="mt-1 text-sm text-mist-500">{r.location}, India</p>

                      {r.note && (
                        <p className="mt-3 max-w-measure-sm text-sm sm:text-base text-mist-400">{r.note}</p>
                      )}

                      {r.skills && (
                        <p className="mt-3 text-sm text-mist-500">
                          {r.skills.join(", ")}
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
      <Quote />


      <Disciplines />
    </div>
  );
}
