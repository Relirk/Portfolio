import PixelSprite from "@/components/pixel-sprite";
import { categoryOf, type Project } from "@/data/projects";
import { formatDate } from "@/lib/date";
import styles from "./styles.module.css";

type Props = {
  project: Project;
  /** Extra actions, after the links of the project */
  children?: React.ReactNode;
};

/** Category, date, description and links, shown in the modal and on the project page. */
export default function ProjectDetails({ project, children }: Props) {
  const category = categoryOf.get(project.id)!;
  const links = [
    { label: category.id === "game" ? "Jogar online" : "Ver online", href: project.cdn_url },
    { label: "Play Store", href: project.google_play_url },
    { label: "App Store", href: project.apple_store_url },
    { label: "Código no GitHub", href: project.github_url },
  ];

  return (
    <div className={styles.details}>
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
        {children}
      </div>
    </div>
  );
}
