# 💼 Recruiter Copilot

Two sides of hiring in one app. **Job hunting?** Get aggregated, de-duped listings from
Indeed. **Recruiting?** Surface warm leads — people actively posting about a skill or topic on
LinkedIn, with their profile and the post that flagged them. Live data, scraped on demand with
[Apify](https://apify.com).

One of the [Apify example apps](../README.md): a small, real, cloneable product built on
ready-made Actors.

## How it works

```
Candidate mode:  role + location → misceres/indeed-scraper        → de-duped job cards
Recruiter mode:  skills / topic  → harvestapi/linkedin-post-search → people + their recent post
```

Each mode is a single Actor run, server-side, with your token kept secret. Candidate results
are de-duped by title+company+location; recruiter results are grouped to one card per person
(their top matching post is the warm-intro hook).

> **Why these Actors?** Both run on a **free Apify plan**. (LinkedIn *jobs* and per-profile
> activity scrapers exist too — `apimaestro/linkedin-profile-posts` works as a per-person
> drill-down — but one Actor per mode keeps it fast and cheap.)

## Run it locally

```bash
npm install
cp .env.example .env.local        # add your APIFY_TOKEN
npm run dev                        # → http://localhost:3003
```

## Deploy (Railway)

Push this folder to its own repo → New Railway project → set `APIFY_TOKEN` → it builds and
serves on `$PORT`.

## Files

| Path | Role |
|------|------|
| `app/page.tsx` | The UI: mode toggle, inputs, results grid. |
| `app/api/search/route.ts` | Runs the right Actor per mode, caches per query. |
| `lib/recruiter.ts` | `searchJobs` (Indeed) + `searchPeople` (LinkedIn), with de-dup. |
| `components/` | `JobCard`, `PersonCard`. |

> ⚠️ Actors are paid per run. This app caps items per search and caches results for 30 minutes.
