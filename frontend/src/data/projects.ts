import type { SpriteName } from "@/lib/sprites";
import data from "./projects.json";

export type Category = "game" | "frontend" | "mobile" | "backend";

export type Project = {
  id: string;
  title: string;
  cover_image: string;
  /** Where the main subject is, from 0 (left) to 1 (right); the middle when absent */
  cover_focus?: number;
  /** YYYY-MM-DD, YYYY-MM when the day is not known, or YYYY/YYYY for a period */
  creation_date?: string;
  /** Trusted HTML, written by hand in projects.json */
  description?: string;
  github_url?: string;
  cdn_url?: string;
  google_play_url?: string;
  apple_store_url?: string;
  apk_download?: string;
};

export type CategoryInfo = {
  id: Category;
  label: string;
  /** How a number of projects is written, as in "6 jogos" */
  plural: string;
  sprite: SpriteName;
  skills: string[];
};

export const projects: Record<Category, Project[]> = data;

export const categories: CategoryInfo[] = [
  {
    id: "game",
    label: "Games",
    plural: "jogos",
    sprite: "sword",
    skills: ["Unity", "Unreal Engine", "Design de cenários", "Tilesets e colisores", "Animação 2D"],
  },
  {
    id: "frontend",
    label: "Front-end",
    plural: "projetos front-end",
    sprite: "code",
    skills: ["React", "Next.js e SSR", "TypeScript", "CSS e animação", "SEO e analytics"],
  },
  {
    id: "mobile",
    label: "Mobile",
    plural: "apps",
    sprite: "phone",
    skills: ["Android nativo", "iOS nativo", "React Native", "Webview", "Publicação nas lojas"],
  },
  {
    id: "backend",
    label: "Back-end",
    plural: "projetos back-end",
    sprite: "server",
    skills: ["Node.js", "Golang", "MongoDB", "APIs e wrappers", "Web scraping"],
  },
];

export const categoryOf = new Map(
  categories.flatMap((category) =>
    projects[category.id].map((project) => [project.id, category] as const),
  ),
);

export const allProjects = categories.flatMap(({ id }) => projects[id]);
