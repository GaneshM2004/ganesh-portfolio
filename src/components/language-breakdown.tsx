import type { LanguageBytes } from "@/lib/repositories";

// Use GitHub language colors only for the chart and its matching legend.
const colors = new Map(Object.entries({
  HTML: "#e34c26", Python: "#3572a5", CSS: "#663399", Batchfile: "#c1f12e",
  JavaScript: "#f1e05a", TypeScript: "#3178c6", Java: "#b07219", Kotlin: "#a97bff",
  Dockerfile: "#384d54", Shell: "#89e051", C: "#555555", "C++": "#f34b7d",
}));

export function LanguageBreakdown({ bytes, primary }: { bytes: LanguageBytes; primary: string | null }) {
  const entries = Object.entries(bytes)
    .filter(([, count]) => Number.isFinite(count) && count > 0)
    .sort((a, b) => b[1] - a[1]);
  const total = entries.reduce((sum, [, count]) => sum + count, 0);
  if (!total) {
    return <span className="block mt-3">{primary ? primary + " · Breakdown unavailable" : "No language data"}</span>;
  }

  const segments = entries.map(([name, count]) => {
    const percent = count / total * 100;
    const label = entries.length === 1 ? "100%" : percent < 0.05 ? "<0.1%" : percent.toFixed(1) + "%";
    return { name, count, percent, label, backgroundColor: colors.get(name) ?? "var(--muted)" };
  });

  return (
    <>
      <div className="language-bar" aria-hidden="true">
        {segments.map(({name, label, percent, backgroundColor}) =>
          <span key={name} title={name + " " + label} style={{width: percent + "%", backgroundColor}} />
        )}
      </div>
      <ul className="language-legend" aria-label="Language share by bytes">
        {segments.map(({name, count, label, backgroundColor}) => (
          <li key={name} title={count.toLocaleString("en-US") + " bytes"}>
            <i style={{ backgroundColor }} aria-hidden="true" />
            <span>{name}</span> {label}
          </li>
        ))}
      </ul>
    </>
  );
}
