import {
  API_BASE,
  COMPANIES,
  jsonFetch,
  resolveCompanySlug,
  toJobCard,
  daysSince,
  writeError,
  type LeverPosting,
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

async function fetchBoard(slug: string): Promise<JobCard[]> {
  const apiSlug = COMPANIES[slug].apiSlug
  const postings = await jsonFetch<LeverPosting[]>(`${API_BASE}/${apiSlug}?mode=json`)
  if (!postings) return []
  return postings.map((p) => toJobCard(slug, p))
}

function renderTable(cards: JobCard[]): string {
  if (cards.length === 0) return "No results."
  const rows = cards.map((c) => {
    const title = (c.title || "").slice(0, 42).padEnd(42)
    const company = (c.company || "—").slice(0, 20).padEnd(20)
    const loc = (c.location || "—").slice(0, 24).padEnd(24)
    const date = (c.date || "—").slice(0, 10)
    return `${c.id.slice(0, 44).padEnd(44)} ${title} ${company} ${loc} ${date}`
  })
  const header =
    "ID".padEnd(44) + " " + "TITLE".padEnd(42) + " " + "COMPANY".padEnd(20) + " " + "LOCATION".padEnd(24) + " DATE"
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

    const boards = await Promise.all(slugs.map(fetchBoard))
    let cards = boards.flat()

    if (opts.query) {
      const q = opts.query.toLowerCase()
      cards = cards.filter((c) => c.title.toLowerCase().includes(q))
    }
    if (opts.location) {
      const l = opts.location.toLowerCase()
      cards = cards.filter((c) => (c.location || "").toLowerCase().includes(l))
    }
    if (opts.jobage && opts.jobage < 9999) {
      cards = cards.filter((c) => {
        const age = daysSince(c.date)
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
