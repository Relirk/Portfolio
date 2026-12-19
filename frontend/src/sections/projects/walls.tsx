"use client";

import { useEffect, useRef } from "react";
import { categories, projects, type Project } from "@/data/projects";
import { createFlow } from "@/lib/flow";
import type { VoxelItem } from "@/lib/voxel-stage";
import Card from "./card";
import Heading from "./heading";
import styles from "./walls.module.css";

const items: VoxelItem[] = [{ sprite: "code", size: 0.5 }];
const category = categories.find(({ id }) => id === "frontend")!;
const half = Math.ceil(projects.frontend.length / 2);

export default function Walls() {
  return (
    <section id="frontend" className={styles.section}>
      <Heading
        category={category}
        items={items}
        text={`${projects.frontend.length} projetos, de telas do Mercado Pago a estudos em React. Arraste cada fila para um lado.`}
      />
      <Row projects={projects.frontend.slice(0, half)} speed={-60} />
      <Row projects={projects.frontend.slice(half)} speed={60} />
    </section>
  );
}

/** Endless row of cards on the inside of a curved wall. */
function Row({ projects, speed }: { projects: Project[]; speed: number }) {
  const rowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const row = rowRef.current!;
    const cards = [...row.children] as HTMLElement[];
    const size = { width: 0, pitch: 0 };
    const resize = new ResizeObserver(() => {
      size.width = row.clientWidth;
      size.pitch = cards[0].offsetWidth * 1.07;
    });
    resize.observe(row);

    const stop = createFlow({
      area: row,
      speed,
      pitch: () => size.pitch,
      count: cards.length,
      render(position) {
        const period = size.pitch * cards.length;
        cards.forEach((card, index) => {
          const raw = index * size.pitch + position;
          const x = raw - period * Math.round(raw / period);
          const side = x / (size.width / 2);
          const visible = Math.abs(x) < size.width / 2 + size.pitch;
          card.style.visibility = visible ? "" : "hidden";
          if (!visible) return;
          const lift = Math.sin(x / 260 + position / 340) * 14;
          card.style.transform =
            `translate3d(${x}px, ${lift}px, ${side * side * 300}px) ` +
            `rotateY(${side * -48}deg) rotateZ(${side * 3}deg)`;
        });
      },
    });
    return () => {
      stop();
      resize.disconnect();
    };
  }, [speed]);

  return (
    <div ref={rowRef} className={styles.row}>
      {projects.map((project, index) => (
        <Card
          key={project.id}
          className={styles.card}
          project={project}
          index={index}
          sizes="27rem"
        />
      ))}
    </div>
  );
}
