import Link from "next/link";
import Cover from "@/components/cover";
import WarpText from "@/components/warp-text";
import { allProjects, categories, projects } from "@/data/projects";
import styles from "./styles.module.css";

const COLUMNS = 5;
const ROWS = 5;

// One project of each category in turn, so the formats mix.
const mixed = Array.from({ length: 12 }, (_, index) =>
  categories.map(({ id }) => projects[id][index]),
)
  .flat()
  .filter(Boolean)
  .slice(0, COLUMNS * ROWS);

const columns = Array.from({ length: COLUMNS }, (_, column) =>
  mixed.filter((_, index) => index % COLUMNS === column),
);

export default function Wall() {
  return (
    <section className={styles.section}>
      <div className={styles.scene} aria-hidden="true">
        <div className={styles.plane}>
          {columns.map((column, index) => (
            <div key={index} className={styles.column}>
              {column.map((project) => (
                <Cover key={project.id} project={project} sizes="20rem" className={styles.cover} />
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className={styles.card}>
        <h2 className={styles.heading}>
          <WarpText text="O arquivo completo" />
        </h2>
        <p>Jogos, sites, apps e APIs, dos primeiros estudos aos produtos em produção.</p>
        <Link className="button" href="/projects">
          Ver os {allProjects.length} projetos
        </Link>
      </div>
    </section>
  );
}
