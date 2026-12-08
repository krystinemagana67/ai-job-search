// Data source: Greenhouse's public job-board JSON API (boards-api.greenhouse.io).
// No authentication required. robots.txt only disallows /embed/ - the /v1/boards/
// API path is unrestricted. There is no server-side search: each company's board
// returns its full job list in one response, and we filter client-side.

export const API_BASE = "https://boards-api.greenhouse.io/v1/boards"

/** Seed list of company slugs (as used in the Greenhouse board URL/API path). */
export const COMPANIES: Record<string, string> = {
  gusto: "Gusto",
  brex: "Brex",
  robinhood: "Robinhood",
  affirm: "Affirm",
  chime: "Chime",
  coinbase: "Coinbase",
  carta: "Carta",
  mercury: "Mercury",
  sofi: "SoFi",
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
      headers: {
        "User-Agent": UA,
        Accept: "application/json",
      },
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

export interface GreenhouseJob {
  id: number
  title: string
  updated_at: string
  first_published?: string
  absolute_url: string
  location?: { name?: string }
  content?: string
  company_name?: string
}

export interface GreenhouseBoard {
  jobs: GreenhouseJob[]
}

export interface JobCard {
  id: string // composite "<company-slug>:<job-id>"
  title: string
  company: string | null
  location: string | null
  date: string | null
  url: string
}

export interface JobDetail extends JobCard {
  description: string | null
  applyUrl: string | null
}

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&#[xX]([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&nbsp;/g, " ")
}

function stripTags(html: string): string {
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()
}

/** Resolve a company slug: accepts a known slug as-is, case-insensitively. */
export function resolveCompanySlug(input: string): string | null {
  const lower = input.toLowerCase()
  if (COMPANIES[lower]) return lower
  const bySlug = Object.keys(COMPANIES).find((s) => s === lower)
  return bySlug ?? null
}

export function toJobCard(slug: string, job: GreenhouseJob): JobCard {
  return {
    id: `${slug}:${job.id}`,
    title: job.title,
    company: job.company_name ?? COMPANIES[slug] ?? slug,
    location: job.location?.name ?? null,
    date: job.updated_at ?? job.first_published ?? null,
    url: job.absolute_url,
  }
}

export function toJobDetail(slug: string, job: GreenhouseJob): JobDetail {
  const card = toJobCard(slug, job)
  let description: string | null = null
  if (job.content) {
    // The content field stores its HTML entity-escaped (e.g. "&lt;div&gt;"), not as
    // raw tags - decode first so <br>/</p> etc. become real tags stripTags can match.
    const decoded = decodeHtmlEntities(job.content)
    const withBreaks = decoded
      .replace(/<\s*br\s*\/?>/gi, "\n")
      .replace(/<\/(p|li|ul|ol|div|h\d)>/gi, "\n")
    description = decodeHtmlEntities(stripTags(withBreaks)).replace(/\n{3,}/g, "\n\n").trim() || null
  }
  return { ...card, description, applyUrl: job.absolute_url }
}

/** Parse a composite id "<slug>:<jobId>" or a job-boards.greenhouse.io URL. */
export function parseCompositeId(input: string): { slug: string; jobId: string } | null {
  const composite = input.match(/^([a-z0-9-]+):(\d+)$/i)
  if (composite) return { slug: composite[1].toLowerCase(), jobId: composite[2] }
  const url = input.match(/greenhouse\.io\/([a-z0-9-]+)\/jobs\/(\d+)/i)
  if (url) return { slug: url[1].toLowerCase(), jobId: url[2] }
  return null
}

/** Days between an ISO date string and now. */
export function daysSince(iso: string | null | undefined): number | null {
  if (!iso) return null
  const then = new Date(iso).getTime()
  if (isNaN(then)) return null
  return (Date.now() - then) / 86400000
}
