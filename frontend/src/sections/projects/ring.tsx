"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import PixelSprite from "@/components/pixel-sprite";
import WarpText from "@/components/warp-text";
import { allProjects, categories, projects } from "@/data/projects";
import { createFlow, pauseFlows } from "@/lib/flow";
import Card from "./card";
import styles from "./ring.module.css";

const PER_CATEGORY = 4;

// One project of each category in turn, so the kinds alternate.
const shown = Array.from({ length: PER_CATEGORY }, (_, index) =>
  categories.map(({ id }) => projects[id][index]),
).flat();

export default function Ring() {
  const areaRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const ring = ringRef.current!;
    // The stylesheet places the cards; the pitch comes from their real size.
    const pitch = () => (ring.firstElementChild as HTMLElement).offsetWidth * 1.08;
    const stop = createFlow({
      area: areaRef.current!,
      speed: 70,
      launch: 1800,
      pitch,
      count: shown.length,
      render(position) {
        const turn = (position / (pitch() * shown.length)) * 360;
        ring.style.transform = `rotateX(-9deg) rotateZ(-4deg) rotateY(${turn}deg)`;
      },
    });
    return () => {
      stop();
      pauseFlows(false);
    };
  }, []);

  return (
    <section className={styles.section}>
      <div ref={areaRef} className={styles.area}>
        <div className={styles.scene} style={{ "--n": shown.length } as React.CSSProperties}>
          <h1 className={styles.title}>
            <WarpText text="Projetos" />
          </h1>
          <div ref={ringRef} className={styles.ring}>
            {shown.map((project, index) => (
              <Card
                key={project.id}
                className={styles.card}
                project={project}
                index={index}
                sizes="20rem"
                twoSided
                eager={index < 4}
              />
            ))}
          </div>
        </div>
      </div>

      <div className={styles.bottom}>
        <p className={styles.text}>
          São {allProjects.length} projetos em quatro classes. Arraste para girar e toque em uma
          carta para abrir.
        </p>
        <nav className={styles.classes} aria-label="Projetos por área">
          {categories.map((category) => (
            <Link
              key={category.id}
              className={styles.class}
              href={`/projects#${category.id}`}
            >
              <PixelSprite className={styles.sprite} name={category.sprite} flat />
              {category.label}
            </Link>
          ))}
        </nav>
        <button
          type="button"
          className={styles.pause}
          onClick={() => {
            pauseFlows(!paused);
            setPaused(!paused);
          }}
        >
          {paused ? "Voltar a girar" : "Parar de girar"}
        </button>
      </div>
    </section>
  );
}
