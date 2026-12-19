import { useEffect, useRef, useState } from "react";
import Cover from "@/components/cover";
import PixelSprite from "@/components/pixel-sprite";
import Preview from "@/components/preview";
import { projectPath, type CategoryInfo, type Project } from "@/data/projects";
import { formatYear } from "@/lib/date";
import { createDeck, type Deck as DeckControls } from "@/lib/deck";
import { openProject } from "@/lib/project-url";
import styles from "./styles.module.css";

type Props = { category: CategoryInfo; projects: Project[] };

// The deck opens on the third project, so there are cards on both sides.
const FIRST = 2;
const BACKS = [-3, -2, -1, 1, 2, 3];

const year = ({ creation_date }: Project) => creation_date && formatYear(creation_date);

export default function Deck({ category, projects }: Props) {
  const [selected, setSelected] = useState(FIRST);
  const stageRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const deckRef = useRef<DeckControls>(null);

  useEffect(() => {
    const deck = createDeck({
      stage: stageRef.current!,
      progress: progressRef.current!,
      first: FIRST,
      still: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      onSelect: setSelected,
    });
    deckRef.current = deck;
    return deck.destroy;
  }, []);

  function onKeyDown(event: React.KeyboardEvent) {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    const next = selected + (step ?? 0);
    if (!step || !projects[next]) return;
    event.preventDefault();
    deckRef.current?.go(next);
    if (document.activeElement?.hasAttribute("data-card")) {
      stageRef.current
        ?.querySelector<HTMLElement>(`[data-card="${next}"]`)
        ?.focus({ preventScroll: true });
    }
  }

  const previous = projects[selected - 1];
  const next = projects[selected + 1];

  return (
    <div
      className={styles.deck}
      role="group"
      aria-roledescription="carrossel"
      aria-label={`Projetos: ${category.label}`}
      onKeyDown={onKeyDown}
    >
      <div ref={stageRef} className={styles.stage}>
        {projects.map((project, index) => (
          <a
            key={project.id}
            data-card={index}
            data-slide={index}
            className={styles.card}
            href={projectPath(project)}
            aria-label={project.title}
            aria-current={index === selected || undefined}
            tabIndex={index === selected ? 0 : -1}
            draggable={false}
            onClick={(event) => {
              if (index === selected) {
                openProject(event, project);
              } else {
                event.preventDefault();
                deckRef.current?.go(index);
              }
            }}
          >
            <span className={styles.frame} />
            <span className={styles.art}>
              {/* Cards far from the front load their cover when they get closer. */}
              {Math.abs(index - selected) < 5 && (
                <Cover project={project} sizes="(max-width: 44rem) 20rem, 52rem" className={styles.cover} />
              )}
              {index === selected && <Preview project={project} className={styles.cover} />}
              <span className={styles.spine}>
                <PixelSprite className={styles.spine_sprite} name={category.sprite} flat />
                <span>{category.label}</span>
                <span className={styles.spine_year}>{year(project)}</span>
              </span>
              <span data-dim className={styles.dim} />
            </span>
            <span className={project.title.length > 14 ? styles.long_name : styles.name}>
              {project.title}
            </span>
          </a>
        ))}
        {BACKS.map((at) => (
          <span
            key={at}
            data-slide={at < 0 ? at : projects.length - 1 + at}
            className={styles.back}
            aria-hidden="true"
          >
            <PixelSprite className={styles.back_sprite} name={category.sprite} flat />
          </span>
        ))}
      </div>

      <div className={styles.controls}>
        <button
          type="button"
          className={styles.step}
          disabled={!previous}
          onClick={() => deckRef.current?.go(selected - 1)}
        >
          <Chevron flip />
          <span className={styles.step_label}>{previous?.title ?? "Início"}</span>
          <span className="sr-only">Projeto anterior</span>
        </button>

        <div className={styles.track}>
          <div ref={progressRef} className={styles.progress} />
          <span className={styles.hint}>Arraste para o lado</span>
          <span className={styles.count} aria-live="polite">
            <span className="sr-only">{projects[selected].title}, </span>
            {selected + 1} de {projects.length}
          </span>
        </div>

        <button
          type="button"
          className={styles.step}
          disabled={!next}
          onClick={() => deckRef.current?.go(selected + 1)}
        >
          <span className={styles.step_label}>{next?.title ?? "Fim"}</span>
          <span className="sr-only">Próximo projeto</span>
          <Chevron />
        </button>
      </div>
    </div>
  );
}

function Chevron({ flip }: { flip?: boolean }) {
  return (
    <svg
      className={styles.chevron}
      viewBox="0 0 22 14"
      aria-hidden="true"
      style={flip ? { transform: "scaleX(-1)" } : undefined}
    >
      <path d="M0 0h4l6 7-6 7H0l6-7zM11 0h4l6 7-6 7h-4l6-7z" fill="currentColor" />
    </svg>
  );
}
