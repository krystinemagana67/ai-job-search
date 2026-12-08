---
name: workday-search
version: 1.0.0
description: >
  Use this skill to search live job listings across a seeded list of companies
  that use Workday as their applicant tracking system, via Workday's public CXS
  (Candidate Experience Service) JSON API. No authentication required. Trigger
  phrases: workday jobs, search workday, myworkdayjobs, company job board,
  "any jobs at <company>", corporate accounting jobs.
context: fork
enabled: true  # set to false to keep this portal installed but have /scrape skip it
allowed-tools: Bash(bun run .agents/skills/workday-search/cli/src/cli.ts *)
---

# Workday Search Skill

Search live job listings from **Workday's public CXS JSON API**
(`<tenant>.<wd#>.myworkdayjobs.com/wday/cxs/...`) across a seeded list of
companies. No authentication, no API key, and **zero runtime dependencies** —
it runs with just `bun`.

> Like `greenhouse-search`, there's no cross-company search on Workday: each
> tenant runs its own career site. This skill holds a small seed list of
> tenant/site pairs (see `KNOWN COMPANIES` below) and queries all of them in
> parallel, or a single one if you name it.

## ⚠️ Best-effort access

Workday's CXS endpoint requires no login and isn't disallowed by any tenant's
`robots.txt` tested so far, but individual tenants may sit behind Akamai bot
management that blocks non-browser traffic without warning. A blocked request
is **not** evidence of a ToS/robots violation - just retry later or treat that
tenant as temporarily unavailable. Keep request volume low.

## When to use this skill

- Search job openings across the seeded company list, or one specific company
- Filter by keyword (server-side, via Workday's own search), location, or approximate posting recency
- Get the full description of a specific job listing

## Seeded companies

Currently seeded (all confirmed live): `pwc` (PwC, `Global_Experienced_Careers`
site - Big 4 audit/tax entry-level pipeline), `gilead` (Gilead Sciences,
`gileadcareers` site - Bay Area corporate accounting department),
`northropgrumman` (Northrop Grumman, `Northrop_Grumman_External_Site` site -
major Antelope Valley/greater-LA-area employer with recurring Accountant/Auditor
openings, some in Redondo Beach), `bakertilly` (Baker Tilly, `BTCareers` site) and `withum` (Withum,
`Withum_Careers_Page` site) - both genuine mid-size CPA/advisory firms,
user-provided. Edit the `COMPANIES` map in `cli/src/helpers.ts` to add or remove
companies; each entry needs `tenant`, `wd` (data-center host segment, e.g.
`wd1`/`wd3`/`wd5`), and `site` (career-site slug) - all three are visible in
the company's live careers URL, e.g.
`https://<tenant>.<wd#>.myworkdayjobs.com/<site>`.

## Commands

### Search job listings

```bash
bun run .agents/skills/workday-search/cli/src/cli.ts search [flags]
```

Key flags:
- `--company <slug>` / `-c <slug>` — a known slug (see above), or `all` (default) to search every seeded company.
- `--query <text>` / `-q <text>` — keyword search, sent server-side via Workday's own `searchText` parameter.
- `--location <text>` / `-l <text>` — location filter (client-side substring match on `locationsText`).
- `--jobage <days>` — best-effort. Workday exposes only a relative string ("Posted Today", "Posted 7 Days Ago", "Posted 30+ Days Ago"), parsed approximately - "30+ Days Ago" is treated as exactly 30, so it may under-filter old postings that are actually much older.
- `--page <n>` — page number (1-indexed, 10 results per page, applied after filtering).
- `--limit <n>` / `-n <n>` — cap total results emitted (client-side). Per-company fetch from the API itself is capped at 20 to keep requests light.
- `--format json|table|plain` — default `json`.

### Fetch full job detail

```bash
bun run .agents/skills/workday-search/cli/src/cli.ts detail <company-slug:/job/...|url> [--format json|plain]
```

The `id` from `search` results is a composite `<company-slug>:<externalPath>`
(e.g. `gilead:/job/Ireland---Cork/Finance---Accounting-Manager_R0053891-1`) so
it stays unambiguous across companies. You may also pass a full
`myworkdayjobs.com/<site>/job/...` URL.

## Usage examples

```bash
# Staff accountant roles across every seeded company
bun run .agents/skills/workday-search/cli/src/cli.ts search -q "staff accountant" --format table

# All matching openings at one company
bun run .agents/skills/workday-search/cli/src/cli.ts search -c pwc -q "audit associate" --format table

# Accountant/Auditor roles at a Palmdale-adjacent employer
bun run .agents/skills/workday-search/cli/src/cli.ts search -c northropgrumman -q "accountant" --format table

# Roles at a CPA/advisory firm
bun run .agents/skills/workday-search/cli/src/cli.ts search -c bakertilly -q "staff accountant" --format table
bun run .agents/skills/workday-search/cli/src/cli.ts search -c withum -q "tax" --format table

# Full detail for a specific job
bun run .agents/skills/workday-search/cli/src/cli.ts detail "gilead:/job/Ireland---Cork/Finance---Accounting-Manager_R0053891-1" --format plain
```

## Output formats

| Format | Best for |
|--------|----------|
| `json` | Default — programmatic use, passing IDs to `detail` |
| `table` | Quick human-readable scanning |
| `plain` | Reading a single job's full detail (`detail` command) |

All errors are written to **stderr** as `{ "error": "...", "code": "..." }` and the process exits with code `1`.

## Notes

- Data source: Workday's public CXS API - the same endpoint the browser career-site widget calls. `search` is a `POST` (Workday has no GET search endpoint); `detail` is a `GET` on the job's own CXS path.
- **`jobDescription` is raw HTML** (not entity-escaped, unlike Greenhouse's `content` field) - `detail` strips tags directly. Verified against a live posting during scaffolding.
- **Posting age is approximate.** Workday returns a relative string, not an ISO date - see the `--jobage` flag note above.
- Job paths are per-tenant, not globally unique - always use the composite `<slug>:<externalPath>` form or a full URL.
- Individual tenants may rate-limit or bot-block; back off and treat as inconclusive, not a hard failure, matching `/scrape`'s Step 4.75 health-check convention.
