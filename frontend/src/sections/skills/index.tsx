import Link from "next/link";
import PixelSprite from "@/components/pixel-sprite";
import WarpText from "@/components/warp-text";
import { categories, projects } from "@/data/projects";
import styles from "./styles.module.css";

export default function Skills() {
  return (
    <section id="skills" className={styles.section}>
      <h2 className={styles.heading}>
        <WarpText text="Skills" />
      </h2>

      <ul className={styles.slabs}>
        {categories.map((category) => (
          <li key={category.id} className={styles.slab}>
            <div className={styles.content}>
              <PixelSprite className={styles.ghost} name={category.sprite} flat />
              <PixelSprite className={styles.sprite} name={category.sprite} />
              <h3 className={styles.title}>{category.label}</h3>
              <ul className={styles.list}>
                {category.skills.map((skill) => (
                  <li key={skill}>{skill}</li>
                ))}
              </ul>
              <Link className={styles.link} href={`/projects#${category.id}`}>
                Ver {projects[category.id].length} {category.plural}
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
