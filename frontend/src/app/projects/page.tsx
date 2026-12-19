import type { Metadata } from "next";
import Contact from "@/sections/contact";
import Fan from "@/sections/projects/fan";
import Helix from "@/sections/projects/helix";
import Rack from "@/sections/projects/rack";
import Ring from "@/sections/projects/ring";
import Walls from "@/sections/projects/walls";

export const metadata: Metadata = {
  title: "Projetos",
  description:
    "Jogos, sites, apps e serviços de back-end feitos por Francisco Olvera desde 2013.",
  alternates: { canonical: "/projects" },
};

export default function Projects() {
  return (
    <>
      <Ring />
      <Fan />
      <Walls />
      <Helix />
      <Rack />
      <Contact />
    </>
  );
}
