"use client";

import {
  ArrowUpRight, BrainCircuit, ChartNoAxesCombined, Database, FileSearch, Headset, KeyRound,
  MapPinned, Network, Play, Route, ScanText, Server, ShieldCheck, Square, Workflow, Zap,
} from "lucide-react";
import { motion, MotionConfig } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { github } from "@/lib/profile";
import { campus, hospital, internship } from "@/lib/repositories";
import { Github, Section, Tags } from "./common";

const projects = [
  {
    title: "MediCore HMS - AI-Powered Hospital Management System", year: "2026", icon: Workflow, repo: hospital,
    description: "Built with Spring Boot and React for patient records, symptom triage and executive reporting.",
    stack: ["Java 21", "Spring Boot 3", "Spring AI", "Spring Security", "Spring Data JPA", "React 18", "PostgreSQL", "Groq API", "JWT"],
    flows: [
      {title:"API request", nodes:[
        { title: "RBAC API", icon: KeyRound, text: "JWT authentication covers 79 REST API operations. Only administrators can manage employees, payroll and vendors." },
        { title: "JPA query", icon: Database, text: "JPA DTO projections fetch only the fields the patient profile needs. In a 10-visit benchmark, SQL queries fell from 12 to 4 and the JSON payload shrank by 68.8%." },
        { title: "React UI", icon: ChartNoAxesCombined, text: "The React 18 interface receives the patient profile as a smaller JSON response from the Spring Boot API." },
      ]},
      {title:"AI services", nodes:[
        { title: "Spring AI", icon: Server, text: "Spring AI sends symptom descriptions to Groq’s Llama 3.3 model and validates the JSON it returns." },
        { title: "Triage", icon: BrainCircuit, text: "The structured response includes an urgency level, a recommended department and warning signs." },
        { title: "Dashboard", icon: ChartNoAxesCombined, text: "The dashboard aggregates metrics from four PostgreSQL tables and generates summaries asynchronously, with a fallback if the AI service fails." },
      ]},
    ],
  },
  {
    title: "AR based Campus Navigation System", year: "2025", icon: MapPinned, repo: campus,
    description: "Offline AR wayfinding for the TCE campus. Four builds support standard navigation, wheelchair access, deaf or non-speaking users, and people with visual impairments.",
    stack: ["Kotlin", "Unity", "AR Foundation", "SQLite", "ML Kit"],
    flows: [{title: "Navigation", nodes:[
      {title: "Room OCR", icon: ScanText, text: "ML Kit reads a room number through the camera and anchors the route to a node on the campus map."},
      {title: "A* routing", icon: Route, text: "A* searches the campus graph offline. Wheelchair mode excludes stairs and other inaccessible routes."},
      {title: "Guidance", icon: Headset, text: "Unity and AR Foundation overlay directions on the camera view. A Call Assistant helps visually impaired users ask for assistance."},
    ]}],
  },
  {
    title: "DPDP Act 2023 AI Compliance Engine", year: "2026", icon: ShieldCheck, repo: internship,
    description: "A retrieval-augmented compliance platform built at CampusPe. Page citations help readers check answers against India’s DPDP Act 2023 and Rules 2025.",
    stack: ["Python", "Flask", "Pydantic", "Groq Llama 3.3 70B", "Sentence Transformers", "ChromaDB", "Redis", "Docker Compose"],
    flows: [{title: "Retrieval", nodes:[
      {title: "API cache", icon: Zap, text: "Four Flask endpoints use Pydantic for validation, Redis for caching and structured JSON for responses. The service has 52 automated tests."},
      {title: "Retrieval", icon: FileSearch, text: "Sentence Transformers and ChromaDB support semantic search across 232 chunks from 39 pages. Relevance filtering narrows the results."},
      {title: "LLM", icon: BrainCircuit, text: "Groq hosts Llama 3.3 70B for response generation. Page-level citations point readers back to the relevant passages in the Act and Rules."},
    ]}],
  },
];

function ProfileBenchmark() {
  return (
    <figure className="benchmark">
      <figcaption>Patient profile · 10-visit integration benchmark</figcaption>
      <div className="benchmark-row">
        SQL queries <span className="measure" aria-hidden><i style={{width: "33.3333%"}} /></span>
        <strong>12 → 4</strong>
      </div>
      <div className="benchmark-row">
        JSON payload <span className="measure" aria-hidden><i style={{width: "31.2%"}} /></span>
        <strong>68.8% smaller</strong>
      </div>
    </figure>
  );
}

function Connections({ branch, step }: { branch: boolean; step: number }) {
  const paths = branch
    ? ["M75 50 H142 Q150 50 150 42 V10 Q150 2 158 2 H225", "M75 50 H142 Q150 50 150 58 V90 Q150 98 158 98 H225"]
    : ["M50 2 H150", "M150 2 H250"];
  return (
    <svg className="connections" viewBox="0 0 300 100" fill="none" preserveAspectRatio="none" aria-hidden>
      {paths.map((path, i) => (
        <g key={path} className={step === i + 1 ? "traced" : undefined}>
          <path d={path} stroke="var(--wire)" strokeDasharray="3 4" opacity=".6" />
          <path className="travel" d={path} pathLength="100" stroke="var(--ink-amber)" strokeWidth="2" />
        </g>
      ))}
    </svg>
  );
}

function Architecture({ project }: {project: typeof projects[number]}) {
  const [flow, setFlow] = useState(0);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const nodes = project.flows[flow].nodes;

  useEffect(() => {
    if (!playing || !panel.current) return;
    const root = document.documentElement;
    const motion = new MutationObserver(() => {
      if (root.dataset.motion !== "on") setPlaying(false);
    });
    motion.observe(root, {attributes: true, attributeFilter: ["data-motion"]});
    const visibility = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) setPlaying(false);
    });
    visibility.observe(panel.current);
    return () => { motion.disconnect(); visibility.disconnect(); };
  }, [playing]);

  function advance() {
    if (!playing) return;
    if (step === nodes.length - 1) setPlaying(false);
    else setStep(step + 1);
  }

  return (
    <div className="architecture" ref={panel} role="group" aria-label={project.title + " data flow"}>
      <div className="flex items-center justify-between flex-wrap gap-3">
        <span className="micro flex items-center gap-2"><Network size={15} />Data flow</span>
        {project.flows.length > 1 && <div className="flow-switch flex">
          {project.flows.map(({title}, i) => <button key={title} aria-pressed={flow === i} onClick={() => {
            setPlaying(false);
            setFlow(i);
            setStep(0);
          }}>{title}</button>)}
        </div>}
      </div>
      <div className={`flow grid grid-cols-3 ${flow ? "branch" : ""}`}>
        <Connections step={step} branch={flow === 1} />
        {nodes.map(({icon: Icon, title}, i) => (
          <motion.button key={title} whileTap={{scale:.95}} whileHover={{y:-6,scale:1.05}}
            onClick={() => {setPlaying(false); setStep(i);}} aria-pressed={i===step}>
            <span><Icon size={23} /></span>{title}
          </motion.button>
        ))}
      </div>
      <div className="flow-copy" aria-live="polite">
        {nodes.map(({title, text}, i) => <p key={title} aria-hidden={i !== step}>{text}</p>)}
      </div>
      <div className="flow-playback">
        <div className="flow-steps" aria-hidden>
          {nodes.map(({title}, i) => (
            <span key={title} className={i < step ? "visited" : ""}>
              {i === step && <i className={playing ? "advancing" : ""} onAnimationEnd={advance} />}
            </span>
          ))}
        </div>
        <button type="button" className="flow-play" onClick={() => {
          if (!playing) setStep(0);
          setPlaying(!playing);
        }}>
          {playing ? <Square size={13} /> : <Play size={14} />}
          {playing ? "Stop flow" : "Play flow"}
        </button>
      </div>
    </div>
  );
}

export function Projects() {
  return (
    <Section id="projects" number="02" title="Featured case studies">
      <MotionConfig transition={{type:"spring", stiffness:320, damping:22}}>
        <div className="projects grid lg:grid-cols-2 gap-8">
          {projects.map((project, i) => (
            <article key={project.title} className="project flex flex-col">
              <div className="project-copy">
                <div className="micro flex items-center gap-3"><project.icon size={20} className="accent" />Project 0{i+1} / {project.year}</div>
                <h3>{project.title}</h3>
                <p>{project.description}</p>
                {project.repo === hospital && <ProfileBenchmark />}
                <Tags items={project.stack} />
              </div>
              <Architecture project={project} />
              <div className="repo-links flex flex-wrap gap-x-6 gap-y-3">
                <a href={github + "/" + project.repo} className="inline-flex items-center gap-2">
                  <Github size={16}/>View repository<ArrowUpRight size={14} />
                </a>
                {project.repo === hospital && <a href={github} className="inline-flex items-center gap-2">
                  GitHub profile<ArrowUpRight size={14} />
                </a>}
              </div>
            </article>
          ))}
        </div>
      </MotionConfig>
    </Section>
  );
}
