# Lever API Reference

## Endpoints

**List postings for a company:**
```
GET https://api.lever.co/v0/postings/<exact-case-slug>?mode=json
```
Returns a bare JSON array of posting objects (not wrapped in an envelope, unlike
Greenhouse's `{ "jobs": [...] }`).

**Single posting detail:**
```
GET https://api.lever.co/v0/postings/<exact-case-slug>/<posting-id>?mode=json
```
Returns a single posting object, same shape as one array element from the list
endpoint.

## Response fields (per posting)

| Field | Notes |
|---|---|
| `id` | UUID string, e.g. `"e4f1267c-cd67-4557-9091-1ac31848edbf"`. |
| `text` | Job title, plain text. |
| `categories.location` | Free-text primary location, e.g. `"Pasadena, CA"`. `categories.allLocations` holds the full list for multi-location postings (unused by this CLI). |
| `createdAt` | **Epoch milliseconds** (not ISO) — converted to ISO 8601 in `toJobCard`/`--jobage` filtering. |
| `hostedUrl` | Public posting URL (`jobs.lever.co/<slug>/<id>`). |
| `applyUrl` | Direct apply-form URL (`jobs.lever.co/<slug>/<id>/apply`). |
| `descriptionPlain` | Full description, **already tag-free plain text** — no HTML stripping needed, unlike Greenhouse's `content` or Workday's `jobDescription`. |
| `workplaceType` | `"remote"` / `"hybrid"` / `"onsite"` — useful for location-tier judgment but not parsed by this CLI. |

## Access rules

- `robots.txt` at `api.lever.co/robots.txt` is fully open: `Allow: /` for all user-agents, `Crawl-delay: 1`.
- `jobs.lever.co/robots.txt` (the human-facing board, **not** used by this CLI) carries AI-crawler-specific disallows including `ClaudeBot` — irrelevant here since all requests go to `api.lever.co`, a different host with its own unrestricted `robots.txt`.
- No authentication, no API key, no rate-limit issues observed during scaffolding (respect the documented 1-second crawl delay anyway).

## Known data-quality quirk

Some companies' stored posting text contains mojibake (double-encoded UTF-8,
e.g. `â€™` where `'` was intended) — confirmed present in Aprio's raw API
response itself during scaffolding, not introduced by this CLI's parsing. Not
corrected, since a blind re-encode heuristic risks corrupting other accounts'
correctly-encoded text.

## Case sensitivity (important)

**Lever's company slug is case-sensitive.** Confirmed by live testing: `Aprio`
(capitalized) returns data, `aprio` (lowercase) 404s; `hcvt` (all lowercase)
is correct for HCVT. The `COMPANIES` map in `cli/src/helpers.ts` stores this
exact-case value as `apiSlug`, separate from the lowercase key used for CLI
flags (`-c aprio`) and composite job IDs (`aprio:<uuid>`). When adding a new
company, use the exact case shown in that company's `jobs.lever.co/<slug>`
URL, not an assumed lowercase form.

## Adding a company

1. Find the company's exact-case Lever slug from its careers page URL: `jobs.lever.co/<slug>`.
2. Verify: `curl https://api.lever.co/v0/postings/<slug>?mode=json` returns a 200 with a non-empty array (a 404 usually means wrong case, not a wrong company — try the exact case from the URL).
3. Add `<lowercase-key>: { apiSlug: "<Exact-Case-Slug>", display: "<Display Name>" }` to the `COMPANIES` map in `cli/src/helpers.ts`.

## Seed list verification log (scaffolded Aug 2026)

Confirmed live via `curl` + CLI `search`/`detail`: `aprio` (apiSlug `Aprio`),
`hcvt` (apiSlug `hcvt`) — both user-provided. Live testing caught the
case-sensitivity bug above (initial implementation used the lowercase internal
key directly as the API slug, silently returning zero results for `Aprio`
until fixed) and confirmed real accounting-titled postings at both, including
a Supervising Senior Accountant role in Pasadena, CA at HCVT.
