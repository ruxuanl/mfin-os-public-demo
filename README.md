# MFin OS · Public Demo

[Open the live demo](https://mfin-os-public-demo.vercel.app/)

MFin OS is a personal workspace for turning TMT research inputs into decisions and follow-up actions. This public edition uses a fictional AI infrastructure coverage universe to show how an analyst can review source notes, compare operating scenarios, generate a source-linked brief for approval, and manage a recruiting pipeline in the same workspace.

## Try it in 30 seconds

1. Open **Research**, switch from Base to Bull, and select a quarter to inspect the numbers.
2. Open a linked source in **Inbox** and mark it reviewed.
3. Follow **Open brief workflow** to generate a draft, approve it, or undo the save.

English and Simplified Chinese are available in the header. **Reset demo** restores the sample records in the current browser and retains your language preference.

## Product walkthrough

| Workspace | What you can do |
| --- | --- |
| Today | See pending sources and tracked opportunities, and check off a time-blocked action plan. |
| Research | Switch AI compute, cloud, and networking coverage. Inspect quarterly sample and forecast values, model a ±15% scenario, and edit a thesis note. |
| Source inbox | Search bilingual fixture content, filter by review status, and inspect the source excerpt and research follow-up. |
| Recruiting pipeline | Review simulated radar results, switch between internships and graduate roles, edit deadlines and stages, and review a pasted job description before saving it to the candidate pool. |
| Brief workflow | Select evidence, preview a deterministic source-linked draft, approve it locally, and undo the save. |

| Today | Research |
| --- | --- |
| ![MFin OS daily workspace with action plan and source queue](docs/screenshots/01-today.png) | ![AI infrastructure research and quarterly scenarios](docs/screenshots/02-research.png) |

| Brief workflow | Recruiting pipeline |
| --- | --- |
| ![Simulated briefing awaiting approval](docs/screenshots/03-workflow.png) | ![Recruiting pipeline after importing a sample JD](docs/screenshots/04-pipeline.png) |

[Mobile workspace screenshot](docs/screenshots/05-mobile-today.png)

## Architecture and data

```text
Vercel CDN → Next.js static routes → React interactions
                                         ↕
                        Synthetic TypeScript fixtures + localStorage
```

The public edition preserves the original workspace’s App Router structure, navy-and-silver desktop palette, mobile navigation, icon set, and rule-based JD parser. The AI infrastructure scenario model is a demo addition. It applies the selected adjustment to each FY27 base quarter and calculates year-over-year growth against the FY26 sample total.

The private edition uses Supabase/PostgreSQL and authorized Google integrations for a single-user workflow. The Public Demo has a separate repository history and Vercel project. Its build contains no database client, credentials, backend API routes, account authorization, scheduled jobs, or model calls. Its records and sources are fictional. Visitor edits are stored in the current browser and are resettable. Imported text is processed locally.

The brief workflow demonstrates an agent-style approval boundary with deterministic fixture text and explicit source references. The recruiting tracker records stage changes locally. It does not send messages or submit applications.

OpenAI Codex was used to inspect the existing implementation, build this edition, and run verification. Token usage is not used as a product capability or performance metric. An evaluation dataset for brief quality and versioned scenario exports are future work.

## Run locally

Node.js 24 and npm are required. No environment variables or credentials are needed.

```bash
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). To check the production-style static build:

```bash
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:browser
```

`npm run preview` serves the export on port 4173 with the configured security headers. Set `DEMO_URL` to run the same browser checks against a deployed domain. Playwright uses a fresh browser context per test and runs desktop and mobile viewports.

## Deploy

Import this repository into a **separate** Vercel project or link it from the [Vercel CLI](https://vercel.com/docs/cli/deploy). Select **Other** as the framework preset. The included `vercel.json` runs `npm ci` and `npm run build`, serves `out/` and configures security headers. The public production hostname should be accessible without deployment protection. Keep the demo project’s environment empty.

The `out/` directory can also be served on another static host with directory indexes and equivalent response headers.
