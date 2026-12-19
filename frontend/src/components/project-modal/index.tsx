"use client";

import { useLayoutEffect, useRef } from "react";
import Cover from "@/components/cover";
import PixelSprite from "@/components/pixel-sprite";
import { allProjects, categoryOf, type Project } from "@/data/projects";
import { formatDate } from "@/lib/date";
import { closeProject, useProjectHash } from "@/lib/project-url";
import styles from "./styles.module.css";

export default function ProjectModal() {
  const hash = useProjectHash();
  const project = allProjects.find(({ id }) => hash === `#id-${id}`);
  return project ? <Dialog key={project.id} project={project} /> : null;
}

function Dialog({ project }: { project: Project }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const category = categoryOf.get(project.id)!;

  // Opens before the next paint, so the view transition captures it open.
  useLayoutEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  const links = [
    { label: category.id === "game" ? "Jogar online" : "Ver online", href: project.cdn_url },
    { label: "Play Store", href: project.google_play_url },
    { label: "App Store", href: project.apple_store_url },
    { label: "Código no GitHub", href: project.github_url },
  ];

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
          <h2 id="modal-title" className={styles.title}>
            {project.title}
          </h2>
        </div>

        <div className={styles.body}>
          <p className={styles.meta}>
            <PixelSprite className={styles.sprite} name={category.sprite} flat />
            <span>{category.label}</span>
            {project.creation_date && <span>{formatDate(project.creation_date)}</span>}
          </p>

          {project.description && (
            <div
              className={styles.description}
              dangerouslySetInnerHTML={{ __html: project.description }}
            />
          )}

          <div className={styles.actions}>
            {links.map(
              ({ label, href }) =>
                href && (
                  <a key={label} className="button" href={href} target="_blank">
                    {label}
                  </a>
                ),
            )}
            {project.apk_download && (
              <a className="button" href={project.apk_download} download>
                Baixar o APK
              </a>
            )}
          </div>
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
