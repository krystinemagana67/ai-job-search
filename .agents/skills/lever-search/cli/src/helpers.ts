// Data source: Lever's public job-postings JSON API (api.lever.co). No
// authentication required. robots.txt at api.lever.co allows all paths. There
// is no server-side keyword search: each company's board returns its full
// posting list in one response, and we filter client-side (same shape as
// greenhouse-search).

export const API_BASE = "https://api.lever.co/v0/postings"

export interface CompanyEntry {
  apiSlug: string // exact-case slug Lever's API requires - confirmed case-sensitive by live testing (e.g. "Aprio" works, "aprio" 404s)
  display: string
}

/** Seed list of companies. Keys are lowercase for CLI ergonomics; apiSlug preserves the exact case Lever requires. */
export const COMPANIES: Record<string, CompanyEntry> = {
  aprio: { apiSlug: "Aprio", display: "Aprio" },
  hcvt: { apiSlug: "hcvt", display: "HCVT" },
}

export function writeError(error: string, code: string): void {
  process.stderr.write(JSON.stringify({ error, code }) + "\n")
}

const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 " +
  "(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"

/** Fetch JSON with exponential backoff on 429/5xx. Returns null on a 404. */
export async function jsonFetch<T>(url: string): Promise<T | null> {
  const maxRetries = 6
  let delay = 500
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const response = await fetch(url, {
      headers: { "User-Agent": UA, Accept: "application/json" },
      redirect: "follow",
      signal: AbortSignal.timeout(15000),
    })
    if (response.status === 429 || response.status >= 500) {
      if (attempt === maxRetries) {
        throw new Error(`Request failed: ${response.status} ${response.statusText}`)
      }
      const jitter = Math.floor(Math.random() * 500)
      await new Promise((r) => setTimeout(r, delay + jitter))
      delay = Math.min(delay * 2, 8000)
      continue
    }
    if (response.status === 404) return null
    if (!response.ok) {
      throw new Error(`Request failed: ${response.status} ${response.statusText}`)
    }
    return (await response.json()) as T
  }
  throw new Error("Request failed after max retries")
}

export interface LeverPosting {
  id: string
  text: string
  categories?: { location?: string; commitment?: string; department?: string; team?: string; allLocations?: string[] }
  createdAt: number // epoch milliseconds
  hostedUrl: string
  applyUrl: string
  descriptionPlain?: string
  workplaceType?: string
  country?: string
}

export interface JobCard {
  id: string // composite "<company-slug>:<posting-id>"
  title: string
  company: string | null
  location: string | null
  date: string | null // ISO 8601, converted from createdAt
  url: string
}

export interface JobDetail extends JobCard {
  description: string | null
  applyUrl: string | null
}

export function resolveCompanySlug(input: string): string | null {
  const lower = input.toLowerCase()
  return COMPANIES[lower] ? lower : null
}

export function toJobCard(slug: string, p: LeverPosting): JobCard {
  return {
    id: `${slug}:${p.id}`,
    title: p.text,
    company: COMPANIES[slug]?.display ?? slug,
    location: p.categories?.location ?? null,
    date: p.createdAt ? new Date(p.createdAt).toISOString() : null,
    url: p.hostedUrl,
  }
}

export function toJobDetail(slug: string, p: LeverPosting): JobDetail {
  const card = toJobCard(slug, p)
  return {
    ...card,
    // descriptionPlain is already tag-free text from Lever's own API - some
    // accounts' data has mojibake (double-encoded UTF-8) baked in upstream;
    // left as-is rather than guessing a re-encode that could corrupt clean text.
    description: p.descriptionPlain?.trim() || null,
    applyUrl: p.applyUrl ?? p.hostedUrl ?? null,
  }
}

/** Parse a composite id "<slug>:<postingId>" or a jobs.lever.co URL. */
export function parseCompositeId(input: string): { slug: string; postingId: string } | null {
  const composite = input.match(/^([a-z0-9-]+):([a-f0-9-]{8,})$/i)
  if (composite) return { slug: composite[1].toLowerCase(), postingId: composite[2] }
  const url = input.match(/jobs\.lever\.co\/([a-z0-9-]+)\/([a-f0-9-]{8,})/i)
  if (url) return { slug: url[1].toLowerCase(), postingId: url[2] }
  return null
}

/** Days between an ISO date string and now. */
export function daysSince(iso: string | null | undefined): number | null {
  if (!iso) return null
  const then = new Date(iso).getTime()
  if (isNaN(then)) return null
  return (Date.now() - then) / 86400000
}
