# GitHub Stats API

**One endpoint. A user's entire GitHub career in a single JSON object.**

Hit `GET /api/commits/{username}` and get back a developer's **lifetime commit
count** — every year since they joined, summed — alongside a full repository
breakdown (owned, original, private). It's a tiny, fast, CORS-ready Next.js 14
edge-style API built to power a "real commit count" badge on a portfolio or
GitHub Pages site, where GitHub's own UI only ever shows the last 12 months.

```jsonc
// GET /api/commits/octocat
{
  "commits": 1308,            // lifetime, not just this year
  "total_repos": 42,
  "repos_count": {
    "owned": 28,              // you own it (not a collaboration)
    "original": 35,           // non-forks — your actual work
    "private": 12
  }
}
```

- **Lifetime commits, done right** — GitHub's contribution calendar is capped at
  a one-year window, so this walks **year-by-year from your account's creation
  date to today** and sums every year. No undercounting.
- **Single GraphQL round trip per concern** — account age, per-year
  contributions, and repo stats are fetched over the GitHub GraphQL API and the
  commit/repo queries run **in parallel** (`Promise.all`).
- **24-hour in-memory cache** — one slow cold call per user, then instant. Keeps
  you well under GitHub's 5000 req/hour token budget.
- **CORS-ready** — `Access-Control-Allow-Origin: *` + an `OPTIONS` preflight
  handler, so you can call it straight from a static site.
- **Typed end to end** — strict TypeScript, every GraphQL shape and API response
  modeled in `types/`.
- **Vercel-native** — App Router route handler, `force-dynamic`, zero config to
  deploy.

## How it works

```mermaid
flowchart TD
    A["Client<br/>GET /api/commits/{username}"] --> B{"Cached &amp; fresh?<br/>(&lt; 24h)"}
    B -- "hit" --> H["Return cached JSON"]
    B -- "miss" --> C["GitHubClient.getUserStats()"]
    C --> D["getTotalCommits()"]
    C --> E["getRepositoryStats()"]
    D --> D1["1 . user.createdAt → start year"]
    D1 --> D2["2 . loop year → now:<br/>sum contributionCalendar"]
    E --> E1["repos: total / owned /<br/>original (non-fork) / private"]
    D2 --> F["Merge results"]
    E1 --> F
    F --> G["Store in 24h cache"]
    G --> H
```

1. **Request** — client calls `/api/commits/{username}`.
2. **Cache check** — if a fresh (< 24h) entry exists, it's returned immediately;
   expired entries are evicted on read.
3. **GitHub GraphQL** — on a miss, in parallel:
   - **Commits**: fetch the user's `createdAt`, then loop each year from that
     year to the current one and sum `contributionCalendar.totalContributions`.
   - **Repos**: total (public + private), owned (`ownerAffiliations: [OWNER]`),
     original (`isFork: false`), and private counts.
4. **Cache & return** — the merged stats are cached for 24 hours and returned.

## Tech stack

| Layer      | Choice                                                        |
| ---------- | ------------------------------------------------------------- |
| Framework  | Next.js 14 (App Router, route handlers)                       |
| Language   | TypeScript (strict)                                           |
| Data       | GitHub GraphQL API v4                                         |
| Caching    | In-process `Map` with 24h TTL                                 |
| Tests      | Vitest                                                        |
| Lint       | ESLint (`next/core-web-vitals`)                               |
| Deploy     | Vercel (serverless)                                           |

## Quick start

### 1. Clone and install

```bash
git clone https://github.com/myselfshravan/git-stats-api.git
cd git-stats-api
npm install
```

### 2. Add a GitHub token

```bash
cp .env.local.example .env.local
```

```env
GITHUB_TOKEN=your_github_personal_access_token_here
```

Create the token at **GitHub → Settings → Developer settings → Personal access
tokens → Generate new token (classic)**, with the `public_repo` scope (or `repo`
if you want private-repo counts).

### 3. Run it

```bash
npm run dev
# → http://localhost:3000
# try: http://localhost:3000/api/commits/octocat
```

### 4. Test, lint, build

```bash
npm test     # Vitest unit tests (pure logic: formatting, cache TTL/eviction)
npm run lint # ESLint (next/core-web-vitals)
npm run build # production build
```

## API

### `GET /api/commits/{username}`

**Success — `200`**

```json
{
  "commits": 1308,
  "total_repos": 42,
  "repos_count": { "owned": 28, "original": 35, "private": 12 }
}
```

| Field                   | Meaning                                              |
| ----------------------- | ---------------------------------------------------- |
| `commits`               | Lifetime commit count across all years               |
| `total_repos`           | All repositories (public + private)                  |
| `repos_count.owned`     | Repos the user owns (excludes collaborations)        |
| `repos_count.original`  | Non-forked repositories (original work)              |
| `repos_count.private`   | Private repositories                                 |

**Errors**

| Status | Body                                      | When                        |
| ------ | ----------------------------------------- | --------------------------- |
| `400`  | `{ "error": "Username is required" }`     | Missing username            |
| `500`  | `{ "error": "GitHub token not configured" }` | `GITHUB_TOKEN` unset     |
| `500`  | `{ "error": "User not found" }`           | No such GitHub user         |

### `OPTIONS /api/commits/{username}`

CORS preflight — returns `200` with the CORS headers.

## Usage examples

### Fetch

```javascript
const res = await fetch('https://your-api.vercel.app/api/commits/octocat');
const { commits, total_repos, repos_count } = await res.json();
console.log(`${commits} lifetime commits across ${total_repos} repos`);
```

### cURL

```bash
curl https://your-api.vercel.app/api/commits/octocat
```

### React

```tsx
import { useEffect, useState } from 'react';

function GitHubStats({ username }: { username: string }) {
  const [stats, setStats] = useState<any>(null);
  useEffect(() => {
    fetch(`https://your-api.vercel.app/api/commits/${username}`)
      .then((r) => r.json())
      .then(setStats);
  }, [username]);
  if (!stats) return <div>Loading…</div>;
  return (
    <div>
      {stats.commits} commits • {stats.total_repos} repositories
    </div>
  );
}
```

## Deploy to Vercel

```bash
npm i -g vercel
vercel
```

Then add `GITHUB_TOKEN` under **Settings → Environment Variables** in the Vercel
dashboard. Or connect the GitHub repo for push-to-deploy.

## Rate limits & caching

- **GitHub API**: 5000 requests/hour with a personal access token.
- **Cache**: 24-hour TTL per user — a cold call warms the cache, every call after
  is instant and costs no GitHub quota.
- The cache is in-process, so it resets on cold starts / redeploys (fine for this
  use case; swap in a shared store if you need cross-instance persistence).

## Project layout

```
app/api/commits/[username]/route.ts   # the API endpoint (+ OPTIONS preflight)
lib/github.ts                         # GitHub GraphQL client
lib/cache.ts                          # 24h in-memory cache
lib/utils.ts                          # CORS headers, number formatting, dates
lib/__tests__/                        # Vitest unit tests
types/index.ts                        # TypeScript types
```

## License

[MIT](./LICENSE) © Shravan Revanna
