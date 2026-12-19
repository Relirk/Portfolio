"use client";

import Cover from "@/components/cover";
import PixelSprite from "@/components/pixel-sprite";
import Preview from "@/components/preview";
import { categoryOf, projectPath, type Project } from "@/data/projects";
import { formatMonth } from "@/lib/date";
import { openProject } from "@/lib/project-url";
import styles from "./card.module.css";

type Props = {
  project: Project;
  index: number;
  sizes: string;
  className?: string;
  /** Adds a back face, for layouts where cards turn away from the viewer. */
  twoSided?: boolean;
  eager?: boolean;
};

export default function Card({ project, index, sizes, className = "", twoSided, eager }: Props) {
  const category = categoryOf.get(project.id)!;
  return (
    <a
      data-card={index}
      className={`${styles.card} ${className}`}
      style={{ "--i": index } as React.CSSProperties}
      href={projectPath(project)}
      draggable={false}
      onClick={(event) => openProject(event, project)}
    >
      <span className={styles.front} data-front>
        <Cover className={styles.cover} project={project} sizes={sizes} eager={eager} />
        <Preview project={project} />
        <span className={styles.name} data-name>
          {project.title}
          {project.creation_date && (
            <span className={styles.date} data-date>
              {formatMonth(project.creation_date)}
            </span>
          )}
        </span>
      </span>
      {twoSided && (
        <span className={styles.back} data-back aria-hidden="true">
          <PixelSprite className={styles.sprite} name={category.sprite} flat />
        </span>
      )}
    </a>
  );
}
