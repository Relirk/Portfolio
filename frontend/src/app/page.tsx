import Career from "@/sections/career";
import ClassSelect from "@/sections/class-select";
import Contact from "@/sections/contact";
import Hero from "@/sections/hero";
import Skills from "@/sections/skills";
import Wall from "@/sections/wall";

export default function Home() {
  return (
    <>
      <Hero />
      <ClassSelect />
      <Skills />
      <Career />
      <Wall />
      <Contact />
    </>
  );
}
