import { API_BASE, COMPANIES, jsonFetch, parseCompositeId, toJobDetail, writeError, type LeverPosting } from "../helpers.js"

export interface DetailOpts {
  id: string
  format: "json" | "plain"
}

export async function runDetail(opts: DetailOpts): Promise<number> {
  const parsed = parseCompositeId(opts.id)
  if (!parsed) {
    writeError(
      `Could not parse "${opts.id}" - expected "<company-slug>:<posting-id>" or a jobs.lever.co URL`,
      "BAD_ID",
    )
    return 1
  }
  const company = COMPANIES[parsed.slug]
  if (!company) {
    writeError(`Unknown company slug "${parsed.slug}"`, "UNKNOWN_COMPANY")
    return 1
  }
  try {
    const posting = await jsonFetch<LeverPosting>(`${API_BASE}/${company.apiSlug}/${parsed.postingId}?mode=json`)
    if (!posting) {
      writeError("Job not found", "NOT_FOUND")
      return 1
    }
    const detail = toJobDetail(parsed.slug, posting)

    if (opts.format === "plain") {
      const lines = [
        detail.title,
        `${detail.company || "—"} · ${detail.location || "—"}`,
        "",
        detail.description || "(no description)",
        "",
        `URL: ${detail.url}`,
      ]
      process.stdout.write(lines.join("\n") + "\n")
    } else {
      process.stdout.write(JSON.stringify(detail, null, 2) + "\n")
    }
    return 0
  } catch (e) {
    writeError(e instanceof Error ? e.message : String(e), "DETAIL_FAILED")
    return 1
  }
}
