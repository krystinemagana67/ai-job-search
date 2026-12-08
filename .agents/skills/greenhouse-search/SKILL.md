---
name: greenhouse-search
version: 1.0.0
description: >
  Use this skill to search live job listings across a seeded list of companies
  that use Greenhouse as their applicant tracking system, via Greenhouse's public
  job-board JSON API. No authentication required. Trigger phrases: greenhouse
  jobs, search greenhouse, company job board, greenhouse.io jobs, "any jobs at
  <company>", accounting jobs at fintech companies.
context: fork
enabled: true  # set to false to keep this portal installed but have /scrape skip it
allowed-tools: Bash(bun run .agents/skills/greenhouse-search/cli/src/cli.ts *)
---

# Greenhouse Search Skill

Search live job listings from **Greenhouse's public job-board JSON API**
(`boards-api.greenhouse.io`) across a seeded list of companies. No authentication,
no API key, and **zero runtime dependencies** — it runs with just `bun`.

> Unlike `linkedin-search`, Greenhouse has no cross-company search: each company
> publishes its own board, and there's no way to search "all Greenhouse jobs
> everywhere." This skill works around that by holding a small seed list of
> company slugs (see `KNOWN COMPANIES` below) and querying all of them in
> parallel, or a single one if you name it.

## When to use this skill

- Search job openings across the seeded company list, or one specific company
- Filter by keyword (job title), location, or posting/update recency
- Get the full description of a specific job listing

## Seeded companies

Currently seeded (all confirmed live as of scaffolding): `gusto`, `brex`,
`robinhood`, `affirm`, `chime`, `coinbase`, `carta`, `mercury`, `sofi` — fintech
and accounting-software companies chosen because they're plausible employers for
corporate accounting/finance-ops roles. Edit the `COMPANIES` map in
`cli/src/helpers.ts` to add or remove companies; each entry needs a Greenhouse
board slug, found in the company's careers URL
(`job-boards.greenhouse.io/<slug>` or `boards.greenhouse.io/<slug>`) or by
testing `https://boards-api.greenhouse.io/v1/boards/<slug>/jobs`.

## Commands

### Search job listings

```bash
bun run .agents/skills/greenhouse-search/cli/src/cli.ts search [flags]
```

Key flags:
- `--company <slug>` / `-c <slug>` — a known slug (see above), or `all` (default) to search every seeded company.
- `--query <text>` / `-q <text>` — keyword filter on job title (client-side substring match).
- `--location <text>` / `-l <text>` — location filter (client-side substring match).
- `--jobage <days>` — posted/updated within N days. Omit for all postings.
- `--page <n>` — page number (1-indexed, 10 results per page, applied after filtering).
- `--limit <n>` / `-n <n>` — cap total results emitted (client-side).
- `--format json|table|plain` — default `json`.

### Fetch full job detail

```bash
bun run .agents/skills/greenhouse-search/cli/src/cli.ts detail <company-slug:job-id|url> [--format json|plain]
```

The `id` from `search` results is a composite `<company-slug>:<job-id>` (e.g.
`gusto:7998368`) so it stays unambiguous across companies. You may also pass a
full `job-boards.greenhouse.io/<slug>/jobs/<id>` URL.

## Usage examples

```bash
# Staff accountant roles across every seeded company, last 14 days
bun run .agents/skills/greenhouse-search/cli/src/cli.ts search -q "staff accountant" --jobage 14 --format table

# All openings at one company
bun run .agents/skills/greenhouse-search/cli/src/cli.ts search -c gusto --format table

# Full detail for a specific job
bun run .agents/skills/greenhouse-search/cli/src/cli.ts detail gusto:7998368 --format plain
```

## Output formats

| Format | Best for |
|--------|----------|
| `json` | Default — programmatic use, passing IDs to `detail` |
| `table` | Quick human-readable scanning |
| `plain` | Reading a single job's full detail (`detail` command) |

All errors are written to **stderr** as `{ "error": "...", "code": "..." }` and the process exits with code `1`.

## Notes

- Data source: Greenhouse's public `boards-api.greenhouse.io/v1/boards/<slug>/jobs` endpoint — no credentials required. `robots.txt` only disallows `/embed/`; the `/v1/boards/` API path is unrestricted.
- **No server-side search.** Each company's board returns its full job list in one response; `search` filters client-side on title/location/date. Large boards mean `--company all` fetches every seeded company's full list on every call — keep the seed list reasonably sized.
- **Content field is entity-escaped**, not raw HTML (`&lt;div&gt;` rather than `<div>`). `detail` decodes entities before stripping tags — verified against a live posting during scaffolding.
- Job IDs are per-company, not globally unique — always use the composite `<slug>:<id>` form.
- No rate-limit issues observed during scaffolding; still keep volume reasonable (see `/scrape`'s general etiquette).
