import {
  COMPANIES,
  postJobs,
  resolveCompanySlug,
  toJobCard,
  approxDaysAgo,
  writeError,
  type JobCard,
} from "../helpers.js"

export interface SearchOpts {
  company?: string // slug, or "all"
  query?: string
  location?: string
  jobage: number
  page: number
  limit?: number
  format: "json" | "table" | "plain"
}

async function fetchCompany(slug: string, query: string): Promise<JobCard[]> {
  const c = COMPANIES[slug]
  const board = await postJobs(c, query, 20, 0)
  if (!board) return []
  return board.jobPostings.map((j) => toJobCard(slug, c, j))
}

function renderTable(cards: JobCard[]): string {
  if (cards.length === 0) return "No results."
  const rows = cards.map((c) => {
    const title = (c.title || "").slice(0, 42).padEnd(42)
    const company = (c.company || "—").slice(0, 20).padEnd(20)
    const loc = (c.location || "—").slice(0, 24).padEnd(24)
    const date = (c.date || "—").slice(0, 20)
    return `${c.id.slice(0, 34).padEnd(34)} ${title} ${company} ${loc} ${date}`
  })
  const header =
    "ID".padEnd(34) + " " + "TITLE".padEnd(42) + " " + "COMPANY".padEnd(20) + " " + "LOCATION".padEnd(24) + " DATE"
  return [header, "-".repeat(header.length), ...rows].join("\n")
}

export async function runSearch(opts: SearchOpts): Promise<number> {
  try {
    const slugs =
      !opts.company || opts.company.toLowerCase() === "all"
        ? Object.keys(COMPANIES)
        : [resolveCompanySlug(opts.company)].filter((s): s is string => s !== null)

    if (opts.company && opts.company.toLowerCase() !== "all" && slugs.length === 0) {
      writeError(`Unknown company "${opts.company}". Known slugs: ${Object.keys(COMPANIES).join(", ")}`, "UNKNOWN_COMPANY")
      return 1
    }

    const results = await Promise.all(slugs.map((slug) => fetchCompany(slug, opts.query || "")))
    let cards = results.flat()

    if (opts.location) {
      const l = opts.location.toLowerCase()
      cards = cards.filter((c) => (c.location || "").toLowerCase().includes(l))
    }
    if (opts.jobage && opts.jobage < 9999) {
      cards = cards.filter((c) => {
        const age = approxDaysAgo(c.date)
        return age === null || age <= opts.jobage
      })
    }

    const pageSize = 10
    const start = (opts.page - 1) * pageSize
    cards = cards.slice(start, start + pageSize)
    if (opts.limit !== undefined && opts.limit >= 0) cards = cards.slice(0, opts.limit)

    if (opts.format === "table") {
      process.stdout.write(renderTable(cards) + "\n")
    } else if (opts.format === "plain") {
      process.stdout.write(
        cards
          .map((c) => `${c.title}\n  ${c.company || "—"} · ${c.location || "—"} · ${c.date || "—"}\n  id: ${c.id}\n  ${c.url}`)
          .join("\n\n") + "\n",
      )
    } else {
      process.stdout.write(JSON.stringify({ meta: { count: cards.length, page: opts.page }, results: cards }, null, 2) + "\n")
    }
    return 0
  } catch (e) {
    writeError(e instanceof Error ? e.message : String(e), "SEARCH_FAILED")
    return 1
  }
}
