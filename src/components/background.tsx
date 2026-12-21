import { Award, Braces, Cpu, Database, GraduationCap, Server, Trophy } from "lucide-react";
import { Section, Tags } from "./common";

export function Experience() {
  return (
    <Section id="experience" title="Experience" number="01">
      <article className="timeline grid">
        <div className="dates flex items-center gap-3">
          <span className="node" />Feb 2026 – May 2026
        </div>
        <div>
          <h3>Generative AI Intern <span className="at">@</span> <span className="accent">CampusPe</span></h3>
          <ul className="bullets grid gap-5">
            <li>Built a compliance platform for India’s DPDP Act 2023 using Sentence Transformers, ChromaDB and Llama 3.3 70B hosted on Groq.</li>
            <li>Indexed <strong>232 passages across 39 pages</strong> of the Act and the 2025 Rules. Added relevance filtering and page citations so readers can trace responses to the source.</li>
            <li>Built <strong>4 REST endpoints</strong> in Python and Flask with Pydantic validation, structured JSON and Redis caching. Verified the service with <strong>52 automated tests</strong>.</li>
            <li>Configured Docker Compose to run Spring Boot, Flask, PostgreSQL and Redis with health checks, persistent storage and startup dependencies.</li>
          </ul>
        </div>
      </article>
    </Section>
  );
}

const groups = [
  { icon: Braces, title: "Languages", skills: ["Java", "Python", "C", "C++", "SQL"] },
  { icon: Server, title: "Backend & Cloud", skills: ["Spring Boot 3", "Spring Security", "Spring Data JPA", "Flask", "REST APIs", "Microservices", "JWT", "Docker", "Docker Compose"] },
  { icon: Database, title: "AI & Data", skills: ["RAG", "Spring AI", "LLM Integration", "Sentence Transformers", "Groq API", "ChromaDB", "PostgreSQL", "MySQL", "Redis"] },
  { icon: Cpu, title: "Core CS", skills: ["DSA", "OOP", "OS"] },
];
export function Credentials() {
  return (
    <Section id="skills" title="Skills & credentials" number="04">
      <div className="matrix grid md:grid-cols-2">
        {groups.map(({ icon: Icon, title, skills }) => <div key={title}>
          <h3 className="flex items-center gap-3"><Icon size={20} className="accent" />{title}</h3>
          <Tags items={skills} />
        </div>)}
      </div>
      <div className="qualifications grid gap-8 md:grid-cols-2">
        <article>
          <GraduationCap className="accent" size={25} />
          <h3>B.E. Computer Science</h3>
          <p>Tontadarya College of Engineering, Gadag</p>
          <p className="font-mono">2022 – 2026 &nbsp; / &nbsp; CGPA 8.9</p>
        </article>
        <article>
          <Trophy className="accent" size={23} />
          <h3>Two first-place awards</h3>
          <p><Award size={16} /> Conference Paper Presentation, Project Symposium 2025</p>
          <p><Award size={16} /> Final Year Project Exhibition, CSE Department</p>
        </article>
      </div>
    </Section>
  );
}
