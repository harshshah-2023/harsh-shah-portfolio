import { useEffect, useRef } from "react";
import { ArrowUpRight, X } from "lucide-react";
import ProjectThumb from "./ProjectThumb";

/** Project details in a native modal dialog: focus trap, Escape and inert background come with it. */
export default function ProjectModal({ project, onClose }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    const opener = document.activeElement;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.showModal();
    return () => {
      document.body.style.overflow = previous;
      dialog.close();
      // React has already removed the dialog, so the browser can't do this itself.
      opener?.focus({ preventScroll: true });
    };
  }, []);

  const [name, kind] = project.title.split(" — ");

  return (
    <dialog
      ref={ref}
      aria-labelledby="project-modal-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === ref.current && onClose()}
      className="project-dialog modal-scroll"
    >
      <button type="button" autoFocus onClick={onClose} aria-label="Close project details" className="project-close">
        <X size={22} aria-hidden="true" />
      </button>

      <div className="aspect-[16/9] max-h-[52vh] w-full overflow-hidden bg-ink-750">
        <ProjectThumb project={project} hero />
      </div>

      <div className="grid gap-10 p-6 sm:p-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h2 id="project-modal-title" className={`display ${kind ? "text-title" : "text-3xl sm:text-4xl"}`}>
            {name}
          </h2>
          {kind && <p className="mt-3 text-xl font-medium text-mist-50">{kind}</p>}
          <p className="mt-6 max-w-measure leading-relaxed">{project.fullDescription}</p>
          <div className="mt-8 flex flex-wrap gap-2.5">
            {project.hasLiveDemo && project.liveUrl && (
              <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="btn btn-solid">
                Live demo <ArrowUpRight size={17} aria-hidden="true" />
              </a>
            )}
            {project.githubUrl && (
              <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="btn btn-line">
                Source <ArrowUpRight size={17} aria-hidden="true" />
              </a>
            )}
          </div>
        </div>

        <div className="space-y-8 lg:col-span-5">
          <div>
            <h3 className="text-lg font-medium">What it does</h3>
            <ul className="mt-3 divide-y divide-edge/[0.14] border-y border-edge/[0.14]">
              {project.highlights.map((item) => (
                <li key={item} className="py-2.5">{item}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-lg font-medium">Built with</h3>
            <p className="mt-2 leading-relaxed">{project.technologies.join(", ")}</p>
          </div>
        </div>
      </div>
    </dialog>
  );
}
