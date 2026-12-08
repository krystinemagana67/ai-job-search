import { COMPANIES, getJobDetail, parseCompositeId, toJobDetail, writeError } from "../helpers.js"

export interface DetailOpts {
  id: string
  format: "json" | "plain"
}

export async function runDetail(opts: DetailOpts): Promise<number> {
  const parsed = parseCompositeId(opts.id)
  if (!parsed) {
    writeError(
      `Could not parse "${opts.id}" - expected "<company-slug>:/job/..." or a myworkdayjobs.com job URL`,
      "BAD_ID",
    )
    return 1
  }
  const c = COMPANIES[parsed.slug]
  if (!c) {
    writeError(`Unknown company slug "${parsed.slug}"`, "UNKNOWN_COMPANY")
    return 1
  }
  try {
    const res = await getJobDetail(c, parsed.externalPath)
    if (!res) {
      writeError("Job not found", "NOT_FOUND")
      return 1
    }
    const detail = toJobDetail(parsed.slug, c, res.jobPostingInfo)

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
