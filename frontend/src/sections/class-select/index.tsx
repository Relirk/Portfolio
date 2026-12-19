"use client";

import { useState } from "react";
import PixelSprite from "@/components/pixel-sprite";
import WarpText from "@/components/warp-text";
import { categories, projects, type Category } from "@/data/projects";
import Deck from "./deck";
import styles from "./styles.module.css";

export default function ClassSelect() {
  const [selected, setSelected] = useState<Category>("game");
  const category = categories.find(({ id }) => id === selected)!;

  return (
    <section id="selecao" className={styles.section}>
      <div className={styles.floor} aria-hidden="true" />
      <p key={selected} className={styles.ghost} aria-hidden="true">
        {category.label}
      </p>

      <div className={styles.top}>
        <h2 className={styles.heading}>
          <WarpText text="Escolha a classe" />
        </h2>
        <div className={styles.classes} role="group" aria-label="Classe">
          {categories.map(({ id, label, sprite }) => (
            <button
              key={id}
              type="button"
              className={styles.class}
              aria-pressed={id === selected}
              onClick={() => setSelected(id)}
            >
              <PixelSprite className={styles.class_sprite} name={sprite} flat />
              {label}
            </button>
          ))}
        </div>
      </div>

      <Deck key={`deck-${selected}`} category={category} projects={projects[selected]} />
    </section>
  );
}
