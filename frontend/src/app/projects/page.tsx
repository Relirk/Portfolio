import type { Metadata } from "next";
import Contact from "@/sections/contact";
import Fan from "@/sections/projects/fan";
import Helix from "@/sections/projects/helix";
import Rack from "@/sections/projects/rack";
import Ring from "@/sections/projects/ring";
import Walls from "@/sections/projects/walls";

export const metadata: Metadata = { title: "Projetos" };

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
