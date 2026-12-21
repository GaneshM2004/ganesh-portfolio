export const reposUrl = "https://api.github.com/users/GaneshM2004/repos?sort=updated&per_page=15";
export function inArchive(repo: { name: string }) {
  return repo.name.toLowerCase() !== "ganesh-portfolio";
}

export const hospital = "Hospital-Management-System---AI-Powered";
export const campus = "Augmented-Reality-Based-Indoor-Navigation-System";
export const internship = "CampusPe_internship_project";

export type LanguageBytes = Record<string, number>;
export type Stack = { languageBytes: LanguageBytes; tools: string[] };
export type Stacks = Record<string, Stack>;

// Verified against the public language breakdowns, manifests and project notes.
export const savedStacks: Stacks = {
  "RVGL-Telemetry": {
    languageBytes: { Python: 148562, Batchfile: 3755 },
    tools: ["Pillow", "NumPy", "PyInstaller", "Win32"],
  },
  "RVGL-Live-SessionScore": {
    languageBytes: { HTML: 71874, Python: 39001, CSS: 2990, Batchfile: 602 },
    tools: ["FastAPI", "Uvicorn", "Jinja2", "Pydantic", "HTTPX", "SQLite"],
  },
  "shadow-ai-gateway": {
    languageBytes: { Python: 9554 },
    tools: ["FastAPI", "Uvicorn", "Streamlit", "Pydantic", "pandas", "Docker Compose"],
  },
  CampusPe_assignments: {
    languageBytes: { Python: 36030, CSS: 16790, JavaScript: 11543, HTML: 4874 },
    tools: ["Flask", "OpenAI SDK", "Groq", "Gemini", "Cohere", "Ollama", "Hugging Face"],
  },
  [hospital]: {
    languageBytes: { JavaScript: 258341, Java: 142775, CSS: 43711, HTML: 364 },
    tools: ["Spring Boot", "Spring AI", "Spring Security", "React", "PostgreSQL", "Groq"],
  },
  [campus]: {
    languageBytes: { Kotlin: 118438 },
    tools: ["Unity", "AR Foundation", "SQLite", "ML Kit"],
  },
  [internship]: {
    languageBytes: { Python: 120713, Java: 45889, JavaScript: 42259, Dockerfile: 1158, HTML: 571, CSS: 22 },
    tools: ["Flask", "Groq", "ChromaDB", "Sentence Transformers", "Redis", "Pydantic", "Spring Boot", "React", "Docker Compose"],
  },
};

export function stackFor(name: string, live: Stacks): Stack {
  const saved = Object.hasOwn(savedStacks, name) ? savedStacks[name] : undefined;
  const stack = Object.hasOwn(live, name) ? live[name] : undefined;
  return {
    languageBytes: stack?.languageBytes ?? saved?.languageBytes ?? {},
    tools: stack?.tools ?? saved?.tools ?? [],
  };
}
