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

## Location Filter

Krystine is searching from Palmdale, CA. Strong remote preference; commuting and relocating are both feasible. When evaluating results, use these tiers:
- **Ideal:** Fully remote (USA)
- **Acceptable:** Onsite/hybrid anywhere in the Santa Barbara-to-San Francisco corridor, west of Interstate 5 (Central Coast, Bay Area)
- **Borderline:** Onsite roles in the greater Los Angeles / Antelope Valley area near Palmdale (discuss with Krystine - relocation/commute is doable but not the stated preference)
- **Too far:** Onsite roles outside California with no remote option, or onsite roles east of Interstate 5 / outside the Santa Barbara-San Francisco corridor

## Language Filter

Your working languages and levels are in CLAUDE.md's Languages table. When filtering scraped results, apply `04-job-evaluation.md`'s Language Gate: a posting requiring a language you haven't declared at all is excluded; a posting requiring a higher level than you declared in a language you do work in is not excluded, flag it clearly instead (see `job-scraper/SKILL.md`'s Step 3 "Quick Fit Assessment" for how the flag surfaces in `/scrape` output). Postings simply *written* in a language you don't work in, that don't require it on the job, are fine.

## Date Filter

Only include jobs posted within the last 14 days, matching `/scrape` Step 1b.3: use a supported recency filter or filter the returned publication dates client-side. A future application deadline does not bypass this discovery window; `/rank` handles deadline expiry and urgency separately after discovery. If a posting date cannot be determined, include it but flag as "date unknown".

## Adapting Queries

If the user specifies a focus area, select queries from the matching category and also generate 2-3 custom queries for that focus. For example:
- "/scrape [focus_area]" -> relevant category queries + custom focus-specific queries
