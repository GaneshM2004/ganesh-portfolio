# Ganesh Vijaykumar Mulgund · Portfolio

I build Java backends and retrieval systems. This site walks through three of my projects and shows how data moves through each one.

**[Visit the live portfolio](https://ganesh-portfolio-henna.vercel.app)** · [GitHub](https://github.com/GaneshM2004) · [LinkedIn](https://www.linkedin.com/in/ganesh-mulgund-2150471b4) · [Run locally](#run-locally)

<picture>
  <source media="(prefers-color-scheme: light)" srcset="docs/screenshots/paper.png">
  <img alt="Portfolio introduction with a layered circuit diagram and project metrics" src="docs/screenshots/blueprint.png">
</picture>

## Explore the projects

- **[MediCore HMS](https://github.com/GaneshM2004/Hospital-Management-System---AI-Powered)** — Follow an authenticated request from Spring Boot through a JPA query to React. The patient profile comparison shows results from a 10-visit integration benchmark.
- **[AR based Campus Navigation System](https://github.com/GaneshM2004/Augmented-Reality-Based-Indoor-Navigation-System)** — See how a room number anchors an offline route and how wheelchair mode excludes stairs.
- **[DPDP compliance platform](https://github.com/GaneshM2004/CampusPe_internship_project)** — Trace a question from a Flask endpoint through semantic retrieval to an answer with page citations.

![MediCore case study showing the JPA query step and the SQL and payload measurements](docs/screenshots/medicore.png)

Select a node to inspect it, or choose **Play flow** to step through the diagram. Both [Blueprint Dark](docs/screenshots/blueprint.png) and [Paper Schematic](docs/screenshots/paper.png) support static and animated views. The site follows the browser’s reduced-motion setting until you choose a preference in the header.

## Architecture

The app uses Next.js App Router, React, TypeScript, Tailwind CSS and Motion. The fonts and SVG drawings ship with the app.

| Area | Implementation |
| --- | --- |
| [Page](src/app/page.tsx) | The server composes the portfolio. Client components handle the diagrams, theme, motion preferences and archive filters. |
| [Case studies](src/components/projects.tsx) | Project descriptions, measurements and diagram nodes live together. The measurements are fixed project results. |
| [Repository archive](src/components/archive.tsx) | The browser requests recent public repositories, excludes this portfolio and renders the list before the technology details arrive. |
| [Stack endpoint](src/app/api/stacks/route.ts) | GitHub language byte counts supply the percentages. Dependency files and curated project notes supply the tool tags. |
| [Contribution endpoint](src/app/api/contributions/route.ts) | The server checks the daily counts against the yearly total. The calendar supports keyboard navigation. |

The server revalidates GitHub data every six hours. Saved snapshots keep the archive and calendar usable during outages and rate limits. No GitHub token is required.

## Run locally

Use Node.js 24 and npm.

```sh
git clone https://github.com/GaneshM2004/ganesh-portfolio.git
cd ganesh-portfolio
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). For an animated preview on a local development server, set `PORTFOLIO_PREVIEW_MOTION=on` in `.env.development.local`. The header switch still takes precedence.

### Optional content

Edit [profile.ts](src/lib/profile.ts) for email and social links. The site also checks for two optional files at build time. A fresh clone hides the corresponding links.

| Local file | Effect |
| --- | --- |
| `public/Ganesh_Resume.pdf` | Enables the résumé download |
| `contact-phone.txt` | Adds a single phone number to the contact section |

Both files stay out of Git history. Their contents are public on any site built with them. Deploy from a checkout containing those files to include them. A Git-only deployment omits them.

## Verification

```sh
npm run lint
npm run typecheck
npm run build
npm start
```

With the site running, open a second terminal and run `npm test`. The Playwright suite uses an installed copy of Google Chrome. It checks hydration, color contrast, responsive layouts, diagram playback, optional contact links, the contribution calendar and GitHub fallback behavior. Set `PORTFOLIO_URL` to target a different local server.

## Deployment

The two API routes need a Next.js server. To publish the owner’s version, run `npx vercel --prod` from the linked project root with both optional files present. To serve it locally, use `npm start`. The [Vercel ignore file](.vercelignore) excludes local environment files, test artifacts and documentation.
