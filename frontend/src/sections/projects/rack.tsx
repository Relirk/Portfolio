import { categories, projects } from "@/data/projects";
import type { VoxelItem } from "@/lib/voxel-stage";
import Card from "./card";
import Heading from "./heading";
import styles from "./rack.module.css";

const items: VoxelItem[] = [{ sprite: "server", size: 0.7 }];
const category = categories.find(({ id }) => id === "backend")!;
const services = projects.backend;

/** Full-width slabs that pile up like servers in a rack. */
export default function Rack() {
  return (
    <section id="backend" className={styles.section}>
      <Heading
        category={category}
        items={items}
        text={`${services.length} projetos de API, painel e web scraping, empilhados como em um rack.`}
      />
      <ul className={styles.rack}>
        {services.map((project, index) => (
          <li
            key={project.id}
            className={styles.unit}
            style={{ "--i": index } as React.CSSProperties}
          >
            <div className={styles.slab}>
              <Card className={styles.card} project={project} index={index} sizes="60rem" />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
