import { useCallback, useState } from "react";
import { ArrowUpRight, Plus } from "lucide-react";
import Stretch from "../common/Stretch";
import ProjectModal from "./ProjectModal";
import ProjectThumb from "./ProjectThumb";
import { PROJECTS } from "./projects";

/** "MahaKavach — AI Crowd…" -> ["MahaKavach", "AI Crowd…"]; plain titles have no second part. */
const splitTitle = (title) => title.split(" — ");

export default function ProjectsGallery() {
  const [selected, setSelected] = useState(null);
  const close = useCallback(() => setSelected(null), []);

  return (
    <div className="page-top bg-ink-900 pb-[clamp(5rem,11vw,10rem)]">
      <div className="wrap">
        <header className="grid items-end gap-8 lg:grid-cols-12">
          <Stretch as="h1" className="text-page lg:col-span-8">
            Projects
          </Stretch>
          <p className="text-lead text-mist-100 lg:col-span-4">
            Six systems, from railway platforms to crop fields. Open one for how it works and what it&apos;s built with.
          </p>
        </header>

        <ul className="project-list">
          {PROJECTS.map((project) => {
            const [name, kind] = splitTitle(project.title);
            return (
              <li key={project.id} className="project">
                {/* The heading's button covers the whole card; links sit above it. */}
                <div className="work-image">
                  <ProjectThumb project={project} />
                </div>
                <div className="mt-5">
                  <h2 className={kind ? "" : "project-long"}>
                    <button type="button" onClick={() => setSelected(project)} className="project-open">
                      {name}
                      <Plus aria-hidden="true" className="project-plus" />
                    </button>
                  </h2>
                  {kind && <p className="mt-1.5 text-lg font-semibold leading-snug text-mist-50">{kind}</p>}
                  <p className="mt-3 max-w-[52ch]">{project.description}</p>
                  <div className="mt-4 flex flex-wrap items-baseline gap-x-6 gap-y-2">
                    {project.hasLiveDemo && project.liveUrl && (
                      <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="link-line relative z-10 text-mist-50">
                        Live demo<span className="sr-only"> of {name}</span> <ArrowUpRight size={15} aria-hidden="true" className="inline" />
                      </a>
                    )}
                    {project.githubUrl && (
                      <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="link-line relative z-10 text-mist-50">
                        Source<span className="sr-only"> of {name}</span> <ArrowUpRight size={15} aria-hidden="true" className="inline" />
                      </a>
                    )}
                    <span className="tabular text-mist-500">{project.year}</span>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      {selected && <ProjectModal project={selected} onClose={close} />}
    </div>
  );
}
