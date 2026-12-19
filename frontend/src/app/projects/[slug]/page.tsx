import type { Metadata } from "next";
import Link from "next/link";
import Cover from "@/components/cover";
import JsonLd from "@/components/json-ld";
import Preview from "@/components/preview";
import ProjectDetails from "@/components/project-details";
import WarpText from "@/components/warp-text";
import { person, siteUrl } from "@/constants";
import {
  allProjects,
  categoryOf,
  projectPath,
  projects,
  shareImage,
  slugOf,
  type Project,
} from "@/data/projects";
import Contact from "@/sections/contact";
import styles from "./styles.module.css";

type Props = { params: Promise<{ slug: string }> };

const bySlug = new Map(allProjects.map((project) => [slugOf(project), project]));

export const dynamicParams = false;

export function generateStaticParams() {
  return [...bySlug.keys()].map((slug) => ({ slug }));
}

/** First sentences of the description, short enough for a search result. */
function summary(project: Project) {
  const text = (project.description ?? "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  return text.length > 155 ? `${text.slice(0, 154).replace(/[\s,;:]+\S*$/, "")}…` : text;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = bySlug.get((await params).slug)!;
  const title = `${project.title} (${categoryOf.get(project.id)!.label})`;
  const description = summary(project);
  return {
    title,
    description,
    alternates: { canonical: projectPath(project) },
    openGraph: {
      title,
      description,
      type: "article",
      locale: "pt_BR",
      url: projectPath(project),
      images: { url: shareImage(project), width: 1200, height: 630 },
    },
  };
}

export default async function ProjectPage({ params }: Props) {
  const project = bySlug.get((await params).slug)!;
  const category = categoryOf.get(project.id)!;
  const siblings = projects[category.id];
  const at = siblings.indexOf(project);
  const around = [
    { label: "Anterior", project: siblings.at(at - 1)! },
    { label: "Próximo", project: siblings[(at + 1) % siblings.length] },
  ];
  const url = siteUrl + projectPath(project);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": category.id === "game" ? "VideoGame" : "CreativeWork",
              name: project.title,
              description: summary(project),
              url,
              image: siteUrl + shareImage(project),
              inLanguage: "pt-BR",
              // A period such as 2016/2019 is not a date, so it is left out.
              dateCreated: project.creation_date?.includes("/") ? undefined : project.creation_date,
              creator: { "@id": person["@id"] },
              sameAs: [
                project.cdn_url,
                project.github_url,
                project.google_play_url,
                project.apple_store_url,
              ].filter(Boolean),
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { name: "Projetos", item: `${siteUrl}/projects` },
                { name: project.title, item: url },
              ].map((item, index) => ({ "@type": "ListItem", position: index + 1, ...item })),
            },
          ],
        }}
      />

      <article className={styles.page}>
        <header className={styles.top}>
          <Link className={styles.back} href={`/projects#${category.id}`}>
            Todos os projetos
          </Link>
          <h1 className={project.title.length > 22 ? styles.long_title : styles.title}>
            <WarpText text={project.title} />
          </h1>
        </header>

        <div className={styles.scene}>
          <div className={styles.art} data-colour>
            <Cover
              className={styles.cover}
              project={project}
              sizes="(max-width: 80rem) 100vw, 76rem"
              alt={`Tela do projeto ${project.title}`}
              priority
            />
            <Preview project={project} controls />
          </div>
        </div>

        <div className={styles.details}>
          <ProjectDetails project={project} />
        </div>

        <nav className={styles.around} aria-label={`Mais projetos: ${category.label}`}>
          {around.map(({ label, project: other }) => (
            <Link key={label} className={styles.other} href={projectPath(other)}>
              <Cover className={styles.other_cover} project={other} sizes="(max-width: 48rem) 100vw, 50vw" />
              <span className={styles.other_text}>
                {label}
                <strong>{other.title}</strong>
              </span>
            </Link>
          ))}
        </nav>
      </article>
      <Contact />
    </>
  );
}
