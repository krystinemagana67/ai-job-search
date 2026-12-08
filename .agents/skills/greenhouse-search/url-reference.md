# Greenhouse API Reference

## Endpoints

**List jobs for a company:**
```
GET https://boards-api.greenhouse.io/v1/boards/<company-slug>/jobs
GET https://boards-api.greenhouse.io/v1/boards/<company-slug>/jobs?content=true
```
Returns `{ "jobs": [...] }`. `content=true` includes each job's full HTML
description inline (entity-escaped); omitted/`false` returns list fields only
(faster for search since we filter client-side on title/location anyway).

**Single job detail:**
```
GET https://boards-api.greenhouse.io/v1/boards/<company-slug>/jobs/<job-id>
GET https://boards-api.greenhouse.io/v1/boards/<company-slug>/jobs/<job-id>?questions=true
```
Always includes `content`. `questions=true` adds the application-form question
schema (unused by this CLI).

## Response fields (per job)

| Field | Notes |
|---|---|
| `id` | Numeric, unique **within** a company's board only — not globally unique. Combine with the company slug for a stable composite ID. |
| `title` | Job title, plain text. |
| `location.name` | Free-text location string, e.g. `"Denver, CO"` or `"Remote - India"`. Can contain multiple locations separated by `;`. |
| `absolute_url` | Public posting URL (`job-boards.greenhouse.io/<slug>/jobs/<id>`). |
| `updated_at` | ISO 8601 timestamp of last update — used as the `date` field and for `--jobage` filtering. |
| `first_published` | ISO 8601 timestamp of original publish — fallback if `updated_at` is missing. |
| `content` | Full HTML description. **Entity-escaped** (`&lt;div&gt;` not `<div>`) — decode entities *before* stripping tags, not after (confirmed by live testing; the reverse order leaves literal `<div>` text in the output). |
| `company_name` | Present on some boards' job objects; falls back to the `COMPANIES` map in `helpers.ts` if absent. |

## Access rules

- `robots.txt` at `boards-api.greenhouse.io/robots.txt` disallows only `/embed/`. The `/v1/boards/` API path used here is unrestricted.
- No authentication, no API key, no rate-limit issues observed during scaffolding (Aug 2026).
- No server-side search or filter parameters exist on this API — `search`/`location`/`jobage` filtering all happens client-side after fetching the full board.

## Adding a company

1. Find the company's Greenhouse slug from its careers page URL: `job-boards.greenhouse.io/<slug>` or `boards.greenhouse.io/<slug>`.
2. Verify: `curl https://boards-api.greenhouse.io/v1/boards/<slug>/jobs` returns a 200 with a non-empty `jobs` array (a 404 means the slug is wrong or the company isn't on Greenhouse).
3. Add `<slug>: "<Display Name>"` to the `COMPANIES` map in `cli/src/helpers.ts`.

## Seed list verification log (scaffolded Aug 2026)

Confirmed live via `curl` + CLI `search`: `gusto`, `brex`, `robinhood`, `affirm`,
`chime`, `coinbase`, `carta`, `mercury`, `sofi`. `bill` (Bill.com) returned 404 —
likely on a different ATS or a renamed/non-obvious slug; not included.
