/* eslint-disable @next/next/no-img-element -- next/image cannot build a srcset in a static export */
import type { Project } from "@/data/projects";

type Props = {
  project: Project;
  sizes: string;
  alt?: string;
  className?: string;
  eager?: boolean;
  /** For the cover that is the main picture of its page. */
  priority?: boolean;
};

// Share of the picture that stays visible in the upright cards.
const CROP = 0.4;

/** Keeps the main subject in view when the picture is cut to an upright card. */
export function coverPosition({ cover_focus = 0.5 }: Project) {
  const focus = (cover_focus - CROP / 2) / (1 - CROP);
  return `${Math.round(Math.min(Math.max(focus, 0), 1) * 100)}% 50%`;
}

/** Project cover in two widths; "npm run thumbs" creates the small one. */
export default function Cover({ project, sizes, alt = "", className, eager, priority }: Props) {
  const large = project.cover_image;
  const small = large.replace(/\.webp$/, "-640.webp");
  return (
    <img
      data-cover
      className={className}
      src={large}
      srcSet={`${small} 640w, ${large} 1200w`}
      sizes={sizes}
      alt={alt}
      style={{ objectPosition: coverPosition(project) }}
      width={1200}
      height={675}
      loading={eager || priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      draggable={false}
    />
  );
}
