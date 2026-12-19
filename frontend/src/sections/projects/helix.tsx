"use client";

import { useEffect, useRef, useState } from "react";
import { categories, projects } from "@/data/projects";
import type { VoxelItem } from "@/lib/voxel-stage";
import { frameDelta } from "@/lib/frame";
import Card from "./card";
import Heading from "./heading";
import styles from "./helix.module.css";

const items: VoxelItem[] = [{ sprite: "phone", size: 0.8 }];
const category = categories.find(({ id }) => id === "mobile")!;
const apps = projects.mobile;
const STEP = 47;
const VISIBLE = 7;

/** Spiral staircase of cards, climbed with the page scroll. */
export default function Helix() {
  const trackRef = useRef<HTMLDivElement>(null);
  const spiralRef = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    // Without motion the stylesheet shows the cards as a plain grid.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const track = trackRef.current!;
    const spiral = spiralRef.current!;
    const cards = [...spiral.children] as HTMLElement[];
    const lastIndex = cards.length - 1;
    track.dataset.live = "";

    let frame = 0;
    let last = 0;
    let position = 0;
    let selected = 0;

    // Only the card in front shows its cover in colour.
    const mark = () =>
      cards.forEach((card, index) => card.toggleAttribute("data-current", index === selected));
    mark();

    const range = () => track.offsetHeight - window.innerHeight;

    function tick(now: number) {
      const delta = frameDelta(now, last);
      last = now;
      const passed = -track.getBoundingClientRect().top / range();
      const target = Math.min(Math.max(passed, 0), 1) * lastIndex;
      position += (target - position) * (1 - Math.exp(-delta * 9));

      const radius = cards[0].offsetWidth * 1.35;
      const rise = cards[0].offsetHeight * 0.4;
      cards.forEach((card, index) => {
        const offset = index - position;
        const visible = Math.abs(offset) < VISIBLE;
        card.style.visibility = visible ? "" : "hidden";
        if (!visible) return;
        card.style.transform =
          `translateY(${offset * rise}px) rotateY(${offset * STEP}deg) ` +
          `translateZ(${radius}px)`;
      });

      const nearest = Math.round(position);
      if (nearest !== selected) {
        selected = nearest;
        mark();
        setCurrent(nearest);
      }
      frame = requestAnimationFrame(tick);
    }

    function onFocus(event: FocusEvent) {
      const card = event.target as HTMLElement;
      if (!card.matches("[data-card]:focus-visible")) return;
      const top = window.scrollY + track.getBoundingClientRect().top;
      window.scrollTo(0, top + (Number(card.dataset.card) / lastIndex) * range());
    }

    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (!entry.isIntersecting) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    });
    visibility.observe(track);
    spiral.addEventListener("focusin", onFocus);
    return () => {
      cancelAnimationFrame(frame);
      visibility.disconnect();
      spiral.removeEventListener("focusin", onFocus);
    };
  }, []);

  return (
    <section id="mobile" className={styles.section}>
      <Heading
        category={category}
        items={items}
        text={`${apps.length} apps, de telas do PIX a exercícios da pós na FIAP.`}
      />
      <div
        ref={trackRef}
        className={styles.track}
        style={{ "--n": apps.length } as React.CSSProperties}
      >
        <div className={styles.stage}>
          <p key={current} className={styles.current} aria-hidden="true">
            {apps[current].title}
          </p>
          <div ref={spiralRef} className={styles.spiral}>
            {apps.map((project, index) => (
              <Card
                key={project.id}
                className={styles.card}
                project={project}
                index={index}
                sizes="30rem"
                twoSided
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
