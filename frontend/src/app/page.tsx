import type { Metadata } from "next";
import JsonLd from "@/components/json-ld";
import { person } from "@/constants";
import Career from "@/sections/career";
import ClassSelect from "@/sections/class-select";
import Contact from "@/sections/contact";
import Hero from "@/sections/hero";
import Skills from "@/sections/skills";
import Wall from "@/sections/wall";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", ...person }} />
      <Hero />
      <ClassSelect />
      <Skills />
      <Career />
      <Wall />
      <Contact />
    </>
  );
}
