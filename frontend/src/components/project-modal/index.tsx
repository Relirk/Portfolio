"use client";

import { useLayoutEffect, useRef } from "react";
import Cover from "@/components/cover";
import Preview from "@/components/preview";
import ProjectDetails from "@/components/project-details";
import { allProjects, projectPath, type Project } from "@/data/projects";
import { closeProject, useProjectHash } from "@/lib/project-url";
import styles from "./styles.module.css";

export default function ProjectModal() {
  const hash = useProjectHash();
  const project = allProjects.find(({ id }) => hash === `#id-${id}`);
  return project ? <Dialog key={project.id} project={project} /> : null;
}

function Dialog({ project }: { project: Project }) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  // Opens before the next paint, so the view transition captures it open.
  useLayoutEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className={styles.modal}
      aria-labelledby="modal-title"
      onClose={closeProject}
      // The dialog has no padding, so a click on the element itself is on the backdrop.
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      <div className={styles.content}>
        <div className={styles.art}>
          <Cover
            className={styles.image}
            project={project}
            sizes="(max-width: 60rem) 100vw, 60rem"
            alt={`Tela do projeto ${project.title}`}
            eager
          />
          <Preview project={project} controls />
          <h2 id="modal-title" className={styles.title}>
            {project.title}
          </h2>
        </div>

        <div className={styles.body}>
          <ProjectDetails project={project}>
            <a className="button button-quiet" href={projectPath(project)}>
              Página do projeto
            </a>
          </ProjectDetails>
        </div>
      </div>

      <button
        type="button"
        className={styles.close}
        aria-label="Fechar"
        onClick={() => dialogRef.current?.close()}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="2.5" />
        </svg>
      </button>
    </dialog>
  );
}
