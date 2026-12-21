"use client";

import { ArrowUpRight, GitFork, RefreshCw, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { github } from "@/lib/profile";
import { LanguageBreakdown } from "./language-breakdown";
import { Contributions } from "./contributions";
import { Section, Tags } from "./common";
import { campus, hospital, inArchive, internship, reposUrl, stackFor, type Stacks, type Stack } from "@/lib/repositories";

const featured = new Set([hospital, internship, campus]);

type Repo = {
  name: string;
  description: string | null;
  language: string | null;
  stargazers_count: number | null;
  forks_count: number | null;
  updated_at: string | null;
  fork: boolean;
};

const descriptions: Record<string,string> = {
  "RVGL-Telemetry": "A Windows race telemetry overlay and OBS capture companion for Re-Volt GL.",
  "RVGL-Live-SessionScore": "A live race scoreboard for Re-Volt GL with a coordinator dashboard and session uploads.",
  "shadow-ai-gateway": "A gateway for monitoring shadow AI usage and operational costs.",
  CampusPe_assignments: "A Flask chatbot and exercises integrating multiple AI providers during the CampusPe internship.",
  [hospital]: "Hospital management with a Java backend, AI symptom triage and a React dashboard.",
  [internship]: "Retrieval and page-level citations for the DPDP Act 2023 and Rules 2025.",
  [campus]: "Accessible offline campus navigation using AR and route planning.",
};

// Public snapshot from 15 December 2026. Missing counters stay unknown.
function snapshot(name: string, language: string, updated_at: string, fork = false, stars = 0, forks = 0): Repo {
  return { name, language, updated_at, fork, description: null, stargazers_count: stars, forks_count: forks };
}
const fallback: Repo[] = [
  snapshot("RVGL-Telemetry", "Python", "2026-12-14", false, 1),
  snapshot(internship, "Python", "2026-11-24"),
  snapshot("RVGL-Live-SessionScore", "HTML", "2026-09-15", false, 0, 1),
  snapshot("shadow-ai-gateway", "Python", "2026-08-20"),
  snapshot(hospital, "JavaScript", "2026-05-23"),
  snapshot(campus, "Kotlin", "2026-05-19", true),
  snapshot("CampusPe_assignments", "Python", "2026-05-04"),
];

const filters = ["All", "Python", "Java", "Kotlin", "Original Only"];
const dateFormat = new Intl.DateTimeFormat("en-GB", {day:"2-digit", month:"short", year:"numeric", timeZone:"UTC"});

function Repository({ repo, stack }: {repo: Repo; stack: Stack}) {
  const description = repo.description && !repo.description.startsWith("http") ? repo.description : descriptions[repo.name];
  return (
    <a className="repository flex flex-col" href={github + "/" + encodeURIComponent(repo.name)}>
      <div className="repo-status flex items-center gap-3">
        <span>{repo.fork ? "Forked" : "Original"}</span>
        {repo.updated_at && <time dateTime={repo.updated_at}>{dateFormat.format(new Date(repo.updated_at))}</time>}
        <ArrowUpRight className="ml-auto" size={18}/>
      </div>
      <h3>{repo.name}</h3>
      <p>{description || "View source on GitHub."}</p>
      {stack.tools.length > 0 && <div className="repo-stack" role="group" aria-label="Frameworks and tools">
        <Tags items={stack.tools} />
      </div>}
      <div className="repo-meta mt-auto">
        <div className="flex gap-2 items-center">
          <span className="language-title">Languages</span>
          <Star size={15} className="ml-auto" aria-label="Stars"/>{repo.stargazers_count ?? "—"}
          <GitFork size={15} aria-label="Forks"/>{repo.forks_count ?? "—"}
        </div>
        <LanguageBreakdown bytes={stack.languageBytes} primary={repo.language} />
      </div>
    </a>
  );
}

export function Archive() {
  const [stacks, setStacks] = useState<Stacks>({});
  const [repos, setRepos] = useState<Repo[] | null>(null);
  const [filter, setFilter] = useState("All");
  const [include, setInclude] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 6500);
    let mounted = true;
    async function update() {
      try {
        const response = await fetch(reposUrl, { signal:controller.signal });
        if (!response.ok) throw new Error("GitHub unavailable");
        const data: Repo[] = await response.json();
        if (!Array.isArray(data) || !data.every(r => typeof r.name === "string" && Number.isFinite(Date.parse(r.updated_at ?? "")))) {
          throw new Error("Invalid response");
        }
        if (mounted) setRepos(data);
      } catch {
        if (mounted) setRepos(fallback);
      } finally {
        clearTimeout(timeout);
      }
    }
    // Render the repository list immediately. Language and dependency requests can take longer.
    fetch("/api/stacks", {signal: controller.signal})
      .then(response => response.ok ? response.json() : null)
      .then(data => { if (mounted && data) setStacks(data); })
      .catch(() => { /* stackFor keeps the verified snapshot available. */ });
    update();
    return () => { mounted = false; clearTimeout(timeout); controller.abort(); };
  }, [attempt]);

  const shown = repos?.filter(inArchive).map(repo => ({repo, stack: stackFor(repo.name, stacks)}))
    .filter(({repo, stack}) => {
      if (!include && featured.has(repo.name)) return false;
      if (filter === "Original Only") return !repo.fork;
      return filter === "All" || Object.hasOwn(stack.languageBytes, filter) ||
        (Object.keys(stack.languageBytes).length === 0 && repo.language === filter);
    });
  return (
    <Section id="archive" number="03" title="GitHub engineering lab">
      <Contributions />
      <div className="archive-bar flex items-center justify-between flex-wrap gap-4">
        <p className="micro">Open source archive</p>
        <div className="flex gap-2 flex-wrap">
          {filters.map(f => <button key={f} aria-pressed={filter === f} onClick={() => {
            setFilter(f);
            if (f === "Kotlin" || f === "Java") setInclude(true);
          }}>{f}</button>)}
        </div>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={include} onChange={e => setInclude(e.target.checked)}/>Include featured projects
        </label>
      </div>
      {repos === fallback && <div className="notice flex gap-4 items-center" role="status">
        Showing saved GitHub data.
        <button className="flex gap-2 items-center" onClick={() => { setRepos(null); setAttempt(n=>n+1); }}><RefreshCw size={14}/> Retry</button>
      </div>}
      <div className="archive-list grid md:grid-cols-2 gap-7" aria-live="polite" aria-busy={!repos}>
        {shown ? shown.map(({repo, stack}) => <Repository key={repo.name} repo={repo} stack={stack}/>) :
          [0,1,2,3].map(i => <div key={i} className="skeleton" aria-label="Loading repositories"/>)}
        {shown?.length === 0 && <p className="notice col-span-full">No matching repositories. {!include &&
          <button onClick={() => setInclude(true)}>Include featured projects</button>}</p>}
      </div>
    </Section>
  );
}
