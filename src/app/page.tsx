import { existsSync, readFileSync } from "node:fs";
import { Blueprint } from "@/components/blueprint";
import { Entrance } from "@/components/entrance";
import { Header } from "@/components/header";
import { Hero } from "@/components/hero";
import { Experience, Credentials } from "@/components/background";
import { Projects } from "@/components/projects";
import { Archive } from "@/components/archive";
import { Contact } from "@/components/contact";

export default function Home() {
  // The owner supplies these optional files to the production build.
  const phone = existsSync("contact-phone.txt") ? readFileSync("contact-phone.txt", "utf8").trim() : "";
  const hasResume = existsSync("public/Ganesh_Resume.pdf");

  return (
    <div id="top">
      <a className="skip" href="#content">Skip to content</a>
      <Blueprint />
      <Entrance />
      <Header hasResume={hasResume} />
      <main id="content">
        <Hero />
        <Experience />
        <Projects />
        <Archive />
        <Credentials />
      </main>
      <Contact phone={phone} />
    </div>
  );
}
