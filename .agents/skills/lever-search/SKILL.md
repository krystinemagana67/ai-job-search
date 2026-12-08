---
name: lever-search
version: 1.0.0
description: >
  Use this skill to search live job listings across a seeded list of companies
  that use Lever as their applicant tracking system, via Lever's public
  postings JSON API. No authentication required. Trigger phrases: lever jobs,
  search lever, jobs.lever.co, company job board, "any jobs at <company>",
  CPA firm jobs.
context: fork
enabled: true  # set to false to keep this portal installed but have /scrape skip it
allowed-tools: Bash(bun run .agents/skills/lever-search/cli/src/cli.ts *)
---

# Lever Search Skill

Search live job listings from **Lever's public postings JSON API**
(`api.lever.co`) across a seeded list of companies. No authentication, no API
key, and **zero runtime dependencies** — it runs with just `bun`.

> Like `greenhouse-search` and `workday-search`, there's no cross-company
> search on Lever: each company publishes its own board. This skill holds a
> small seed list of company slugs (see `KNOWN COMPANIES` below) and queries
> all of them in parallel, or a single one if you name it.

## ⚠️ Lever slugs are case-sensitive

`api.lever.co/v0/postings/<slug>` requires the **exact case** the company
registered with Lever - `Aprio` returns data, `aprio` 404s, while `hcvt` (all
lowercase) is correct for HCVT. The `COMPANIES` map in `cli/src/helpers.ts`
stores this as a separate `apiSlug` field distinct from the lowercase internal
key used in CLI flags and composite IDs - confirmed by live testing during
scaffolding, so don't "clean up" a mixed-case `apiSlug` value assuming it's a
typo.

## When to use this skill

- Search job openings across the seeded company list, or one specific company
- Filter by keyword (job title), location, or posting recency
- Get the full description of a specific job listing

## Seeded companies

Currently seeded (both confirmed live, user-provided): `aprio` (Aprio, a
national CPA/advisory firm), `hcvt` (HCVT, a CPA/advisory firm with real
Southern California openings). Edit the `COMPANIES` map in
`cli/src/helpers.ts` to add or remove companies; each entry needs the exact-case
Lever slug from the company's `jobs.lever.co/<slug>` careers URL, or by testing
`https://api.lever.co/v0/postings/<slug>?mode=json`.

## Commands

### Search job listings

```bash
bun run .agents/skills/lever-search/cli/src/cli.ts search [flags]
```

Key flags:
- `--company <slug>` / `-c <slug>` — a known slug (see above), or `all` (default) to search every seeded company.
- `--query <text>` / `-q <text>` — keyword filter on job title (client-side substring match).
- `--location <text>` / `-l <text>` — location filter (client-side substring match).
- `--jobage <days>` — posted within N days (based on Lever's `createdAt` timestamp). Omit for all postings.
- `--page <n>` — page number (1-indexed, 10 results per page, applied after filtering).
- `--limit <n>` / `-n <n>` — cap total results emitted (client-side).
- `--format json|table|plain` — default `json`.

### Fetch full job detail

```bash
bun run .agents/skills/lever-search/cli/src/cli.ts detail <company-slug:posting-id|url> [--format json|plain]
```

The `id` from `search` results is a composite `<company-slug>:<posting-id>`
(e.g. `hcvt:015b946a-1a74-4165-b0ca-6b69f5df7ddd`) so it stays unambiguous
across companies. You may also pass a full `jobs.lever.co/<slug>/<id>` URL.

## Usage examples

```bash
# Staff accountant roles across every seeded company
bun run .agents/skills/lever-search/cli/src/cli.ts search -q "accountant" --format table

# All openings at one company
bun run .agents/skills/lever-search/cli/src/cli.ts search -c hcvt --format table

# Full detail for a specific job
bun run .agents/skills/lever-search/cli/src/cli.ts detail "hcvt:015b946a-1a74-4165-b0ca-6b69f5df7ddd" --format plain
```

## Output formats

| Format | Best for |
|--------|----------|
| `json` | Default — programmatic use, passing IDs to `detail` |
| `table` | Quick human-readable scanning |
| `plain` | Reading a single job's full detail (`detail` command) |

All errors are written to **stderr** as `{ "error": "...", "code": "..." }` and the process exits with code `1`.

## Notes

- Data source: Lever's public `api.lever.co/v0/postings/<slug>` endpoint — no credentials required. `robots.txt` on `api.lever.co` allows all paths (the AI-crawler-specific disallows live on the human-facing `jobs.lever.co` board, a different host this CLI never queries).
- **No server-side keyword search.** Each company's board returns its full posting list in one response (already close to plain text via `descriptionPlain` - no HTML stripping needed, unlike Greenhouse/Workday); `search` filters client-side on title/location/date.
- **Some accounts' description text has upstream mojibake** (double-encoded UTF-8, visible as garbled characters) baked into Lever's own stored data — confirmed present in the raw API response itself, not introduced by this CLI's parsing. Left as-is rather than guessing a re-encode that could corrupt correctly-encoded text from other accounts.
- Posting IDs are UUIDs, per-company but effectively globally unique in practice — the composite `<slug>:<id>` form is still used for consistency with the other two portal skills.
