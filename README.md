# MFin OS · Public Demo

[Open the original MFin OS workspace with synthetic data](https://mfin-os-public-demo.vercel.app/)

MFin OS is a personal operating workspace for recruiting, coursework, email triage, scheduling, and review. This public deployment uses the existing MFin OS application and the previously prepared demonstration dataset. Visitors can open the workspace without signing in.

## Walkthrough

- Open the **Dashboard** to review the application funnel and inbox activity.
- Search **海岚** in the workspace header to find matching roles and mail. On the search page, try **已经回复了的投递** for a condition-based query against the sample records.
- Switch between tracked roles and the candidate pool under **实习**. Open a record to review its JD, stage, and timeline.
- Browse **收件箱**, **日历**, **学业**, **秋招**, and **材料** to inspect related sample records.
- Open **日报与周报** to read archived reports or **模拟面试** to review sample questions, answers, feedback, and PDF records.

The original app interface is in Simplified Chinese. The sample workspace is anchored to November 2026.

| Today | Dashboard |
| --- | --- |
| ![MFin OS daily workspace](docs/screenshots/original-01-today.png) | ![MFin OS recruiting dashboard](docs/screenshots/original-02-dashboard.png) |

| Tracked internships | Interview archive |
| --- | --- |
| ![MFin OS internship workspace](docs/screenshots/original-03-internships.png) | ![Original interview archive with synthetic records](docs/screenshots/original-04-interviews.png) |

[Mobile workspace screenshot](docs/screenshots/original-05-mobile.png)

## Public data boundary

The public deployment imports the original demonstration copy's synthetic records. It reads bundled JSON and sample PDFs. Searches, filters, tabs, record details, and archive downloads are available. The public instance has a read-only data adapter and denies write requests. External account connections, uploads, live model inference, and scheduled automation are disabled.

The private application uses Next.js, React, TypeScript, Supabase/PostgreSQL and authorized integrations. This deployment uses a dedicated Vercel project and the original workspace components, with a fixture-backed adapter in place of the personal database and providers.

## Run or deploy

Use Node.js 24.

```bash
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). For a production-style build, run `npm run build` and `npm start`. The repository runs without credentials.

Deploy to a separate Vercel project using the **Next.js** preset and the included `vercel.json`. Keep the project environment clear of personal account credentials. The Next.js package is patched in this public deployment independently of the personal installation.
