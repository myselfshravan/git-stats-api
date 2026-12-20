# Launch posts

Drafts for announcing GitHub Stats API. Pick one, paste, ship.

---

## X / Twitter

GitHub only ever shows you the last 12 months of commits. I wanted the **whole
number** — a dev's entire career in one API call.

So I built GitHub Stats API: `GET /api/commits/{username}` →

```json
{ "commits": 1308, "total_repos": 42,
  "repos_count": { "owned": 28, "original": 35, "private": 12 } }
```

It walks the GitHub GraphQL API year-by-year from your account's creation date to
today and sums every contribution calendar — so nothing gets undercounted. Repo
stats fetched in parallel, 24-hour cache so you stay under the rate limit, CORS
on by default so you can call it straight from a static portfolio.

Next.js 14, strict TypeScript, Vercel-ready. Open source 👇
https://github.com/myselfshravan/git-stats-api

---

## LinkedIn

**GitHub's profile only shows your last year of commits. I built the API that
shows your whole career.**

GitHub Stats API is a tiny, fast, open-source Next.js 14 service with a single
endpoint — `GET /api/commits/{username}` — that returns a developer's **lifetime
commit count** plus a full repository breakdown (owned, original/non-fork,
private) as clean JSON.

The interesting bit is getting "lifetime" right. GitHub's contribution calendar
is capped at a rolling 12-month window, so a naive query massively undercounts.
This service instead reads your account's creation date and loops **year by year
to the present**, summing each year's contributions — then runs the commit and
repository GraphQL queries in parallel.

Built for speed and good GitHub citizenship:

- **24-hour in-memory cache** per user — one cold call, then instant, keeping you
  comfortably under GitHub's 5000 req/hour token budget.
- **CORS-ready** with an OPTIONS preflight handler, so it drops straight into a
  portfolio or GitHub Pages site.
- **Strict TypeScript** end to end, every GraphQL shape and response modeled.
- **Vercel-native** App Router route handler — deploy with one command.

Perfect for powering a "real commit count" badge on your personal site.

Next.js 14 · TypeScript · GitHub GraphQL · Vitest · Vercel. MIT licensed.

Code: https://github.com/myselfshravan/git-stats-api
