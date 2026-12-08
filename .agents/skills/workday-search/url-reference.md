# Workday CXS API Reference

## Endpoints

**List/search jobs for a company (POST only — no GET search exists):**
```
POST https://<tenant>.<wd#>.myworkdayjobs.com/wday/cxs/<tenant>/<site>/jobs
Content-Type: application/json

{ "appliedFacets": {}, "limit": 20, "offset": 0, "searchText": "accountant" }
```
Returns `{ "total": N, "jobPostings": [...], "facets": [...] }`. `searchText`
performs Workday's own server-side keyword search (title + description).
`appliedFacets` can filter by location/category IDs pulled from the `facets`
array in a prior response — unused by this CLI (client-side location filtering
is simpler and doesn't require pre-resolving facet IDs per tenant).

**Single job detail (GET):**
```
GET https://<tenant>.<wd#>.myworkdayjobs.com/wday/cxs/<tenant>/<site><externalPath>
```
`externalPath` comes verbatim from a job posting's `externalPath` field (starts
with `/job/...`). Returns `{ "jobPostingInfo": {...}, "hiringOrganization": {...}, "similarJobs": [...] }`.

## Response fields

**Search result (`jobPostings[]`):**

| Field | Notes |
|---|---|
| `title` | Job title, plain text. |
| `externalPath` | Relative path (`/job/<location-slug>/<title-slug>_<reqId>[-N]`) — combine with tenant/wd/site to build both the CXS detail URL and the public apply URL. |
| `locationsText` | Free-text, e.g. `"Ireland - Cork"` or `"5 Locations"` (Workday collapses multi-location postings — no full list in the search response). |
| `postedOn` | **Relative text only** — `"Posted Today"`, `"Posted Yesterday"`, `"Posted N Days Ago"`, `"Posted 30+ Days Ago"`. No absolute date anywhere in the search response. |
| `bulletFields` | Array, typically `[jobReqId]` (e.g. `"R0053891"`). |

**Detail response (`jobPostingInfo`):**

| Field | Notes |
|---|---|
| `id` | Workday's internal opaque ID (not the human-readable req ID). |
| `title`, `location`, `postedOn`, `jobReqId` | Same shape as search, `location` here is a single string not `locationsText`. |
| `jobDescription` | Full HTML description. **Raw tags**, not entity-escaped (unlike Greenhouse's `content` field) — confirmed by live testing against a Gilead posting. |
| `externalUrl` | The public-facing apply URL, e.g. `https://<tenant>.<wd#>.myworkdayjobs.com/<site><externalPath>`. Use this as the canonical `url`/`applyUrl`. |
| `remoteType` | e.g. `"Onsite - Hybrid Eligible"` — useful for location-tier judgment but not parsed by this CLI. |

Note: the detail response does **not** echo `externalPath` directly — recover
it by regex from `externalUrl` (see `externalPathFromDetail` in `helpers.ts`).

## Access rules

- No authentication or API key required — this is the same endpoint the public career-site widget calls in the browser.
- `robots.txt` on tested tenants (`pfizer.wd1`, `pwc.wd3`, `gilead.wd1`) does not disallow `/wday/cxs/*`.
- Some tenants run Akamai bot management that can block non-browser `User-Agent`s or high-frequency traffic without warning (a plain 403/timeout, not a documented policy). Treat as inconclusive/rate-limited, never as proof of a ToS violation — back off and retry later, matching `/scrape`'s Step 4.75 convention for other portals.

## Adding a company

1. Find the tenant/wd/site from the company's live careers URL: `https://<tenant>.<wd#>.myworkdayjobs.com/<site>`.
2. Verify: `curl -X POST https://<tenant>.<wd#>.myworkdayjobs.com/wday/cxs/<tenant>/<site>/jobs -H "Content-Type: application/json" -d '{"appliedFacets":{},"limit":5,"offset":0,"searchText":""}'` returns a 200 with a non-empty `jobPostings` array. A 404/422 usually means the `site` slug is wrong (the tenant itself may still be valid) — check the company's actual careers page for the exact site path rather than guessing.
3. Add `<slug>: { tenant: "...", wd: "...", site: "...", display: "..." }` to the `COMPANIES` map in `cli/src/helpers.ts`.

## Seed list verification log (scaffolded/updated Aug 2026)

Confirmed live via `curl` + CLI `search`/`detail`: `pwc` (`pwc.wd3`,
`Global_Experienced_Careers`), `gilead` (`gilead.wd1`, `gileadcareers`),
`northropgrumman` (`ngc.wd1`, `Northrop_Grumman_External_Site` — found via web
search, confirmed with a live `search`/`detail` round-trip returning real
Accountant/Auditor postings, including one in Redondo Beach, CA), `bakertilly`
(`bakertilly.wd5`, `BTCareers` — user-provided, a genuine mid-size CPA/advisory
firm; confirmed with a live `search`/`detail` round-trip returning 13 real
accounting/tax/advisory postings), `withum` (`withum.wd108`,
`Withum_Careers_Page` — user-provided, another mid-size CPA firm; confirmed
live with real Tax Supervisor/Senior Accountant postings, including one in
Encino, CA). Also smoke-tested against `pfizer.wd1`/`PfizerCareers` during
initial API recon (not added to the seed list — Pfizer isn't a strong fit for
entry-level accounting, kept as a reference example only).

**Follow-up on the other four leads from initial research** (`intuit`,
`deloitte`, `ey`, `kpmg` tenants that responded 422 rather than a clean 404):
resolved by direct research rather than slug-guessing. None turned out to be
viable:
- **Intuit** — not on Workday at all; its careers site (`jobs.intuit.com`) runs on Avature/Talentbrew.
- **Deloitte** — US careers run on `apply.deloitte.com`, not Workday. Only some non-US regional offices (Ireland, France) are on Workday.
- **EY** — not on Workday; uses SuccessFactors (`careers.ey.com`).
- **KPMG** — no Workday presence found; uses its own career portal infrastructure.

The earlier 422 responses on those four tenants were Workday tenants that
exist for unrelated reasons (shared hosting, name collisions, or regional
offices) — not evidence that the company's actual careers site is on Workday.
Don't retry slug-guessing on these four without new evidence.
