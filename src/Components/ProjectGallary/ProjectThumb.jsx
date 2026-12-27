import { useState } from "react";
import ThreadArt from "./ThreadArt";

/** Project screenshot, or drawn artwork when there is none (or it fails to load). */
export default function ProjectThumb({ project, className = "", hero = false }) {
  const source = hero ? project.heroImage : project.image;
  const [failed, setFailed] = useState(false);

  if (!source || failed) return <ThreadArt category={project.category} label={`Illustration for ${project.title}`} />;

  return (
    <img
      src={source}
      alt={`${project.title} interface`}
      loading={hero ? "eager" : "lazy"}
      decoding="async"
      onError={() => setFailed(true)}
      className={`h-full w-full object-cover ${className}`}
    />
  );
}
