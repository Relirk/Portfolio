import type { MetadataRoute } from "next";
import { siteUrl } from "@/constants";
import { allProjects, projectPath } from "@/data/projects";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/projects", ...allProjects.map(projectPath)].map((path) => ({
    url: siteUrl + path,
  }));
}
