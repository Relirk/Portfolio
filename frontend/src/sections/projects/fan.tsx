"use client";

import { categories, projects } from "@/data/projects";
import type { VoxelItem } from "@/lib/voxel-stage";
import Card from "./card";
import styles from "./fan.module.css";
import Heading from "./heading";

const items: VoxelItem[] = [{ sprite: "sword", size: 0.78 }];
const category = categories.find(({ id }) => id === "game")!;
const games = projects.game;

// The card under the pointer tilts and its sheen follows the light.
function tilt(event: React.PointerEvent<HTMLElement>) {
  if (event.pointerType !== "mouse") return;
  const card = (event.target as Element).closest<HTMLElement>("[data-slot]");
  if (!card) return;
  const box = card.getBoundingClientRect();
  card.style.setProperty("--x", ((event.clientX - box.left) / box.width).toFixed(3));
  card.style.setProperty("--y", ((event.clientY - box.top) / box.height).toFixed(3));
}

export default function Fan() {
  return (
    <section id="game" className={styles.section}>
      <Heading
        category={category}
        items={items}
        text={`${games.length} jogos, de um clone de Flappy Bird a um metroidvania. Puxe uma carta da mão.`}
      />
      <ul
        className={styles.hand}
        style={{ "--n": games.length } as React.CSSProperties}
        onPointerMove={tilt}
      >
        {games.map((project, index) => (
          <li
            key={project.id}
            data-slot
            className={styles.slot}
            style={{ "--i": index } as React.CSSProperties}
          >
            <Card className={styles.card} project={project} index={index} sizes="44rem" />
          </li>
        ))}
      </ul>
    </section>
  );
}
