import { campus, hospital, inArchive, internship, reposUrl, savedStacks, type Stack } from "@/lib/repositories";

type Repo = { name: string; default_branch: string; language: string | null };
const owner = "GaneshM2004";
const cacheSeconds = 21600;

// Non-root manifests and technologies seen in the projects but absent from package lists.
const projects = new Map<string, { files: string[]; tools: string[] }>([
  ["RVGL-Telemetry", { files:["requirements.txt"], tools:["Win32"] }],
  ["RVGL-Live-SessionScore", { files:["requirements.txt"], tools:["SQLite"] }],
  ["shadow-ai-gateway", { files:["requirements.txt"], tools:["Docker Compose"] }],
  ["CampusPe_assignments", {
    files:["Assignment_ChatbotAI/backend/requirements.txt", "API_Integration_assignment/requirements.txt"],
    tools:["Ollama", "Hugging Face"],
  }],
  [internship, { files:["ai-service/requirements.txt", "frontend/package.json"], tools:["Spring Boot", "Docker Compose"] }],
  [hospital, { files:[], tools:savedStacks[hospital].tools }],
  [campus, { files:[], tools:savedStacks[campus].tools }],
]);

// Only show recognizable technologies, not every transitive or utility dependency.
const packages = new Map(Object.entries({
  pillow:"Pillow", numpy:"NumPy", pyinstaller:"PyInstaller", fastapi:"FastAPI",
  uvicorn:"Uvicorn", streamlit:"Streamlit", jinja2:"Jinja2", pydantic:"Pydantic",
  pandas:"pandas", httpx:"HTTPX", flask:"Flask", django:"Django", openai:"OpenAI SDK",
  groq:"Groq", "google-generativeai":"Gemini", "google-genai":"Gemini", cohere:"Cohere",
  redis:"Redis", chromadb:"ChromaDB", "sentence-transformers":"Sentence Transformers",
  react:"React", next:"Next.js", vue:"Vue", express:"Express", tailwindcss:"Tailwind CSS",
  vite:"Vite", typescript:"TypeScript", mongoose:"Mongoose", prisma:"Prisma",
}));

async function read(url: string) {
  const response = await fetch(url, {
    next: { revalidate: cacheSeconds },
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error("GitHub data unavailable");
  return response;
}

async function dependencies(base: string, file: string) {
  const response = await read(base + file);
  const names = file.endsWith("package.json")
    ? Object.keys((await response.json()).dependencies ?? {})
    : (await response.text()).split(/\r?\n/).map(line => line.trim().match(/^[\w.-]+/)?.[0] ?? "");
  return names.flatMap(name => packages.get(name.toLowerCase()) ?? []);
}

async function fetchStack(repo: Repo): Promise<Stack> {
  const project = projects.get(repo.name);
  const saved = Object.hasOwn(savedStacks, repo.name) ? savedStacks[repo.name] : undefined;
  const files = project?.files ?? (repo.language === "Python" ? ["requirements.txt"] :
    ["TypeScript", "JavaScript"].includes(repo.language ?? "") ? ["package.json"] : []);
  const path = owner + "/" + encodeURIComponent(repo.name);
  const base = "https://raw.githubusercontent.com/" + path + "/" + encodeURIComponent(repo.default_branch) + "/";
  const [languageBytes, tools] = await Promise.all([
    read("https://api.github.com/repos/" + path + "/languages")
      .then(response => response.json()).catch(() => saved?.languageBytes ?? {}),
    Promise.all(files.map(file => dependencies(base, file)))
      .then(found => found.flat()).catch(() => saved?.tools ?? []),
  ]);
  return {
    languageBytes,
    tools: [...new Set([...tools, ...(project?.tools ?? [])])],
  };
}

export async function GET() {
  try {
    const repos: Repo[] = await (await read(reposUrl)).json();
    const entries = await Promise.all(repos.filter(inArchive).map(async repo => [repo.name, await fetchStack(repo)]));
    return Response.json(Object.fromEntries(entries), {
      headers: { "Cache-Control": "public, max-age=900, s-maxage=21600, stale-while-revalidate=86400" },
    });
  } catch {
    return Response.json(savedStacks, { headers: { "Cache-Control": "no-store" } });
  }
}
