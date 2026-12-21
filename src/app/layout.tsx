import type { Metadata } from "next";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";
import "./calendar.css";
import "./motion.css";
import "./blueprint.css";

export const metadata: Metadata = {
  title: "Ganesh Vijaykumar Mulgund — Backend & GenAI Systems Engineer",
  description: "Software development engineer in Gadag, Karnataka. Explore my work with Java, Spring Boot, REST APIs and retrieval-augmented generation.",
};

// Resolve preferences before the first paint. React always renders identical control markup.
const previewMotion = process.env.NODE_ENV === "development" && process.env.PORTFOLIO_PREVIEW_MOTION === "on";
const preferences = `(() => {
  const root = document.documentElement;
  let choice;
  try {
    if (localStorage.getItem("theme") === "paper") root.dataset.theme = "paper";
    choice = localStorage.getItem("portfolio-motion");
  } catch {}
  const preview = ${previewMotion} && ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
  if (choice === "on" || choice === "off") {
    root.dataset.motion = choice;
  } else if (preview) {
    root.dataset.motion = "on";
  } else {
    root.dataset.followSystem = "";
    root.dataset.motion = matchMedia("(prefers-reduced-motion: reduce)").matches ? "off" : "on";
  }
  const reload = performance.getEntriesByType("navigation")[0]?.type === "reload";
  if (root.dataset.motion === "on" && (!location.hash || location.hash === "#top" || reload)) {
    root.dataset.intro = "play";
  }
})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: preferences }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
