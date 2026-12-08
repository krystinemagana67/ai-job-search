# Search Queries for Job Scraper

<!-- SETUP: Customize these queries based on your skills, target roles, and location -->

## Installed portal CLIs (primary for `/scrape`)

`/scrape` discovers every portal skill under `.agents/skills/*/SKILL.md` and runs its CLI first. None ship with AI Job Search: copy the ones for your market from [community-portals](https://github.com/ai-job-search-dev/community-portals) (e.g. `linkedin-search`, `freehire-search` under `portals/global/`), or build one with `/add-portal`. You do **not** need a matching `site:` line below for those CLIs to run.

The `site:` query templates in this file are the **WebSearch fallback** — for portals without a CLI, company career pages, or when a CLI fails.

**Language scope:** write every query category in every language listed in your CLAUDE.md Languages table (typically 1-2, sometimes more). A posting requiring a language you have *not* declared, as a job condition, is excluded before scoring; a posting requiring a *higher level* than you declared in a language you *do* work in is flagged for your own judgment, not excluded — see `04-job-evaluation.md`'s Language Gate, the single source of truth for this rule. Translate each category's keywords rather than machine-translating word-for-word (e.g. "Frontend Developer" -> "Desarrollador Frontend", not a literal word-for-word translation) if you work in more than one language.

## Search Sites

Primary:
- **linkedin.com/jobs** - LinkedIn job listings (filter: USA / CA); also covered by `linkedin-search` CLI
- **Handshake** - student/early-career job board (no CLI skill installed yet - use WebSearch `site:` fallback or set up manually)

No Danish portals (Jobindex, Jobbank, Jobdanmark, Jobnet) - not relevant to this market, skip those CLIs if present.

Secondary (company career pages via Google):
- Direct Google searches with `site:` filters for known target companies (broad search, no specific target list)

## Query Categories

Queries are grouped by priority. Write **each category in every language from your Languages table** (see Language scope above). Combine each query with your location terms (e.g. your city, region, or metro area) where the site supports it.

Each priority has two kinds of block. **Plain terms** blocks are what the portal CLIs consume: one term per line, one CLI call per term, no `OR`, no `site:` prefix, and no location (the CLI's location flag, or the city in `--query` where that portal's SKILL.md says so, carries it). Quote a multi-word phrase only if the portal's `Query syntax:` line says quoting is honoured. **WebSearch-only** blocks are Google syntax (`site:`, quotes, `OR`) for the fallback path and are never passed to a CLI.

**Organize by function, not job title.** The same underlying work carries different titles across companies and markets (a "Data Scientist" role at one employer may be posted as "Insights Analyst" or "Data Consultant" at another). Name each priority category after the function it covers, and list several plausible job titles as query variants within that category rather than betting an entire priority tier on one exact title string.

### Priority 1: Accounting Internships & Entry-Level Bookkeeping

These match Krystine's strongest and most desired career direction.

#### Plain terms (portal CLIs)

```
accounting intern
bookkeeper
accounts payable
```

#### WebSearch-only (`site:` fallback)

```
site:linkedin.com/jobs "accounting internship" remote OR California
site:linkedin.com/jobs "bookkeeping" entry level California
site:handshake.com "accounting internship"
site:linkedin.com/jobs "accounts payable" entry level California
site:linkedin.com/jobs "staff accountant" new grad OR "recent graduate" California
site:linkedin.com/jobs "junior accountant" OR "accounting associate" California
site:linkedin.com/jobs "accounts receivable" entry level California
```

### Priority 2: Tax & Audit Internships

These match coursework and domain interest.

#### Plain terms (portal CLIs)

```
[YOUR_DOMAIN_KEYWORD_1]
[YOUR_DOMAIN_KEYWORD_2]
```

#### WebSearch-only (`site:` fallback)

```
site:linkedin.com/jobs "tax internship" California
site:linkedin.com/jobs "audit internship" California
site:handshake.com "tax internship" OR "audit internship"
site:linkedin.com/jobs "tax associate" OR "junior auditor" OR "audit associate" California
site:linkedin.com/jobs "seasonal tax preparer" California
```

### Priority 3: Accounting Clerk & Adjacent Roles

Adjacent roles Krystine could pivot into.

#### Plain terms (portal CLIs)

```
[YOUR_ADJACENT_TITLE_1]
[YOUR_ADJACENT_TITLE_2]
```

#### WebSearch-only (`site:` fallback)

```
site:linkedin.com/jobs "accounting clerk" California
site:linkedin.com/jobs "QuickBooks" bookkeeper remote OR California
site:linkedin.com/jobs "accounting assistant" California
site:linkedin.com/jobs "accounts payable clerk" OR "accounts receivable clerk" California
site:linkedin.com/jobs "payroll clerk" OR "payroll specialist" entry level California
site:linkedin.com/jobs "billing specialist" OR "accounting technician" California
site:linkedin.com/jobs "financial analyst I" entry level California
```

### Priority 4: Broader Search (Wider Net)

#### Plain terms (portal CLIs)

```
[YOUR_KEY_SKILL] developer
technical consultant
```

#### WebSearch-only (`site:` fallback)

```
site:linkedin.com/jobs "GAAP" entry level remote OR California
site:linkedin.com/jobs bookkeeping OR accounting remote
```

### Priority 5: Credential & Software Stretch Terms

Not skills Krystine currently has - these are search terms to surface postings that mention them alongside entry-level accounting titles, since some employers list them as "nice to have" rather than required.

```
site:linkedin.com/jobs "CPA track" OR "CPA exam eligible" OR "CPA candidate" California
site:linkedin.com/jobs "enrolled agent" OR "EA" tax California
site:linkedin.com/jobs "NetSuite" OR "Sage Intacct" OR "Xero" entry level California
site:linkedin.com/jobs "SAP" OR "Oracle Financials" OR "ADP" accounting entry level California
site:linkedin.com/jobs "Bill.com" OR "Concur" accounting remote OR California
```

### Priority 6: CPA Firm Career Pages (WebSearch fallback only)

These regional/mid-size CPA and advisory firms are **not** on Greenhouse,
Workday, or Lever (confirmed by live API testing while building
`greenhouse-search`/`workday-search`/`lever-search`) - there is no CLI that
can reach them, so this WebSearch `site:` fallback is the only way `/scrape`
covers them at all. Domains below are each firm's actual careers URL
(user-provided), not guessed:

| Firm | Careers domain/path |
|---|---|
| CBIZ | `ebez.fa.us2.oraclecloud.com` (Oracle Cloud tenant - unique to CBIZ) |
| RSM | `jobs.rsmus.com` |
| BDO | `ebqb.fa.us2.oraclecloud.com` (Oracle Cloud tenant - unique to BDO) |
| CohnReznick | `cohnreznick.com/careers` |
| Crowe | `careers.crowe.com` |
| Forvis Mazars | `jobs.forvismazars.us` |
| Eide Bailly | `careers.eidebailly.com` |
| Wipfli | `careers.wipfli.com` |
| Citrin Cooperman | `paycomonline.net` (shared Paycom platform - **not** company-specific, so every query below includes "Citrin Cooperman" as a keyword to disambiguate from other Paycom-hosted employers) |

```
site:ebez.fa.us2.oraclecloud.com "staff accountant" OR "accounting associate"
site:jobs.rsmus.com "staff accountant" OR "audit associate" California
site:ebqb.fa.us2.oraclecloud.com "staff accountant" OR "accounting associate"
site:cohnreznick.com/careers "staff accountant" OR "early career"
site:careers.crowe.com "staff accountant" OR "student"
site:jobs.forvismazars.us "staff accountant" California
site:careers.eidebailly.com "staff accountant" California
site:careers.wipfli.com "staff accountant" California
site:paycomonline.net "Citrin Cooperman" "staff accountant" OR "accounting associate"
```

## Location Filter

Krystine is searching from Salinas, CA. Strong remote preference; commuting and relocating are both feasible. When evaluating results, use these tiers:
- **Ideal:** Fully remote (USA)
- **Acceptable:** Onsite/hybrid ONLY in:
  - Santa Barbara
  - The Bay Area (San Francisco, San Jose, Oakland, and surrounding Bay Area cities)
  - Sacramento / Central Valley (Sacramento, Davis, Roseville, Stockton, Modesto)
  - Northern California's North Coast (Santa Rosa, Sonoma, Mendocino, Eureka/Humboldt)
- **Too far:** Everything else onsite - including greater Los Angeles / Antelope Valley (near Palmdale), San Diego, Ventura County/Central Coast cities other than Santa Barbara, the Sierra/Tahoe area, the far north (Redding/Chico), and anywhere outside California with no remote option

This is a narrower scope than the original wide-open California search - onsite/hybrid roles in greater LA/Antelope Valley, San Diego, or Central Coast cities other than Santa Barbara are Too far unless fully remote. Sacramento/Central Valley and the North Coast were added back in as Acceptable regions within Northern California.

## Language Filter

Your working languages and levels are in CLAUDE.md's Languages table. When filtering scraped results, apply `04-job-evaluation.md`'s Language Gate: a posting requiring a language you haven't declared at all is excluded; a posting requiring a higher level than you declared in a language you do work in is not excluded, flag it clearly instead (see `job-scraper/SKILL.md`'s Step 3 "Quick Fit Assessment" for how the flag surfaces in `/scrape` output). Postings simply *written* in a language you don't work in, that don't require it on the job, are fine.

## Date Filter

Only include jobs posted within the last 14 days, matching `/scrape` Step 1b.3: use a supported recency filter or filter the returned publication dates client-side. A future application deadline does not bypass this discovery window; `/rank` handles deadline expiry and urgency separately after discovery. If a posting date cannot be determined, include it but flag as "date unknown".

**Start date preference:** Prioritize postings with a near-term start date - ideally starting in 2026 (this includes internships listed as Fall 2026, Winter/Spring 2026, or "start immediately"/"ASAP"). Krystine graduates June 2026, so:
- Roles starting anytime in 2026 (internships or entry-level/new-grad roles) are the target.
- Postings for internships starting **2027 or later** (e.g. "Summer 2027 internship") should be deprioritized/flagged as lower priority rather than excluded, since they may still be worth applying to early but aren't the current focus.
- If a posting doesn't state a start date, include it as normal (don't penalize) but note "start date unknown" in the scrape output.

## Adapting Queries

If the user specifies a focus area, select queries from the matching category and also generate 2-3 custom queries for that focus. For example:
- "/scrape [focus_area]" -> relevant category queries + custom focus-specific queries
