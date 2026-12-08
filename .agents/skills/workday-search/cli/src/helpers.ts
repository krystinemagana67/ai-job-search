// Data source: Workday's public CXS (Candidate Experience Service) JSON API,
// the same endpoint the browser career-site widget uses. No authentication
// required, though Akamai bot management protects some tenants and may block
// non-browser traffic without warning (never evidence of a robots.txt block -
// see SKILL.md).

export interface CompanyEntry {
  tenant: string
  wd: string // data-center host segment, e.g. "wd1", "wd3", "wd5"
  site: string // career-site slug, e.g. "PfizerCareers"
  display: string
}

/** Seed list of companies known to be live on Workday's public CXS API. */
export const COMPANIES: Record<string, CompanyEntry> = {
  pwc: { tenant: "pwc", wd: "wd3", site: "Global_Experienced_Careers", display: "PwC" },
  gilead: { tenant: "gilead", wd: "wd1", site: "gileadcareers", display: "Gilead Sciences" },
  northropgrumman: { tenant: "ngc", wd: "wd1", site: "Northrop_Grumman_External_Site", display: "Northrop Grumman" },
  bakertilly: { tenant: "bakertilly", wd: "wd5", site: "BTCareers", display: "Baker Tilly" },
  withum: { tenant: "withum", wd: "wd108", site: "Withum_Careers_Page", display: "Withum" },
}

export function writeError(error: string, code: string): void {
  process.stderr.write(JSON.stringify({ error, code }) + "\n")
}

const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 " +
  "(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"

async function fetchWithBackoff(url: string, init: RequestInit): Promise<Response | null> {
  const maxRetries = 6
  let delay = 500
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const response = await fetch(url, {
      ...init,
      headers: { "User-Agent": UA, ...(init.headers || {}) },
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
    return response
  }
  throw new Error("Request failed after max retries")
}

export function boardUrl(c: CompanyEntry): string {
  return `https://${c.tenant}.${c.wd}.myworkdayjobs.com/wday/cxs/${c.tenant}/${c.site}/jobs`
}

export function detailApiUrl(c: CompanyEntry, externalPath: string): string {
  return `https://${c.tenant}.${c.wd}.myworkdayjobs.com/wday/cxs/${c.tenant}/${c.site}${externalPath}`
}

export function publicUrl(c: CompanyEntry, externalPath: string): string {
  return `https://${c.tenant}.${c.wd}.myworkdayjobs.com/${c.site}${externalPath}`
}

/** POST the CXS jobs search endpoint (Workday has no GET search - search is POST-only). */
export async function postJobs(c: CompanyEntry, searchText: string, limit: number, offset: number): Promise<WorkdayBoard | null> {
  const res = await fetchWithBackoff(boardUrl(c), {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ appliedFacets: {}, limit, offset, searchText }),
  })
  if (!res) return null
  return (await res.json()) as WorkdayBoard
}

export async function getJobDetail(c: CompanyEntry, externalPath: string): Promise<WorkdayJobDetailResponse | null> {
  const res = await fetchWithBackoff(detailApiUrl(c, externalPath), {
    method: "GET",
    headers: { Accept: "application/json" },
  })
  if (!res) return null
  return (await res.json()) as WorkdayJobDetailResponse
}

export interface WorkdayJobPosting {
  title: string
  externalPath: string
  locationsText: string
  postedOn: string
  bulletFields?: string[] // typically [jobReqId]
}

export interface WorkdayBoard {
  total: number
  jobPostings: WorkdayJobPosting[]
}

export interface WorkdayJobPostingInfo {
  id: string
  title: string
  jobDescription: string
  location: string
  postedOn: string
  jobReqId: string
  country?: { descriptor?: string }
  remoteType?: string
  externalUrl?: string
}

export interface WorkdayJobDetailResponse {
  jobPostingInfo: WorkdayJobPostingInfo
}

export interface JobCard {
  id: string // composite "<company-slug>:<externalPath>"
  title: string
  company: string | null
  location: string | null
  date: string | null // relative Workday text, e.g. "Posted 7 Days Ago" - see approxDaysAgo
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

export function toJobCard(slug: string, c: CompanyEntry, job: WorkdayJobPosting): JobCard {
  return {
    id: `${slug}:${job.externalPath}`,
    title: job.title,
    company: c.display,
    location: job.locationsText || null,
    date: job.postedOn || null,
    url: publicUrl(c, job.externalPath),
  }
}

function stripTags(html: string): string {
  return html
    .replace(/<\s*br\s*\/?>/gi, "\n")
    .replace(/<\/(p|li|ul|ol|div|h\d)>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
}

export function toJobDetail(slug: string, c: CompanyEntry, info: WorkdayJobPostingInfo): JobDetail {
  return {
    id: `${slug}:${externalPathFromDetail(info)}`,
    title: info.title,
    company: c.display,
    location: info.location || null,
    date: info.postedOn || null,
    url: info.externalUrl || publicUrl(c, externalPathFromDetail(info)),
    description: info.jobDescription ? stripTags(info.jobDescription) : null,
    applyUrl: info.externalUrl || null,
  }
}

/** The detail response doesn't echo externalPath directly - recover it from externalUrl. */
function externalPathFromDetail(info: WorkdayJobPostingInfo): string {
  if (!info.externalUrl) return `/job/${info.jobReqId}`
  const m = info.externalUrl.match(/myworkdayjobs\.com\/[^/]+(\/job\/.+)$/)
  return m ? m[1] : `/job/${info.jobReqId}`
}

/** Parse a composite id "<slug>:/job/..." or a myworkdayjobs.com URL. */
export function parseCompositeId(input: string): { slug: string; externalPath: string } | null {
  // Check the URL form first - "https:..." would otherwise match the composite
  // regex below (with "https" misread as the slug), since both use a ":" separator.
  const url = input.match(/^https?:\/\/([a-z0-9-]+)\.(wd\d+)\.myworkdayjobs\.com\/([^/]+)(\/job\/.+)$/i)
  if (url) {
    const [, tenant, wd, , externalPath] = url
    const slug = Object.keys(COMPANIES).find(
      (k) => COMPANIES[k].tenant.toLowerCase() === tenant.toLowerCase() && COMPANIES[k].wd.toLowerCase() === wd.toLowerCase(),
    )
    if (slug) return { slug, externalPath }
    return null
  }

  const composite = input.match(/^([a-z0-9-]+):(\/.+)$/i)
  if (composite) return { slug: composite[1].toLowerCase(), externalPath: composite[2] }

  return null
}

/** Approximate days-ago from Workday's relative postedOn text. Returns null if unparseable. */
export function approxDaysAgo(postedOn: string | null): number | null {
  if (!postedOn) return null
  const text = postedOn.toLowerCase()
  if (text.includes("today")) return 0
  if (text.includes("yesterday")) return 1
  const m = text.match(/(\d+)\+?\s*days?\s*ago/)
  if (m) return parseInt(m[1], 10)
  return null
}
