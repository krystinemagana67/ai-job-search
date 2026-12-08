#!/usr/bin/env bun
// Self-contained CLI for searching jobs on Workday's public CXS (Candidate
// Experience Service) JSON API, across a seeded list of company tenants. No
// external CLI framework, so it runs anywhere `bun` is available with zero
// install beyond the repo clone. No authentication required.

import { runSearch, type SearchOpts } from "./commands/search.js"
import { runDetail, type DetailOpts } from "./commands/detail.js"
import { COMPANIES } from "./helpers.js"

interface Flags {
  _: string[]
  [k: string]: string | boolean | string[]
}

function parseFlags(argv: string[]): Flags {
  const flags: Flags = { _: [] }
  const alias: Record<string, string> = { q: "query", l: "location", n: "limit", c: "company" }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a.startsWith("--") || a.startsWith("-")) {
      const key = alias[a.replace(/^-+/, "")] ?? a.replace(/^-+/, "")
      const next = argv[i + 1]
      if (next === undefined || next.startsWith("-")) {
        flags[key] = true
      } else {
        flags[key] = next
        i++
      }
    } else {
      ;(flags._ as string[]).push(a)
    }
  }
  return flags
}

const HELP = `workday-cli — search jobs across a seeded list of Workday company career sites

USAGE
  bun run src/cli.ts search [flags]
  bun run src/cli.ts detail <company-slug:/job/...|url> [--format json|plain]

SEARCH FLAGS
  --company, -c <slug>    Company slug, or "all" (default) to search every seeded company.
  --query, -q <text>      Keyword search (server-side, via Workday's searchText param).
  --location, -l <text>   Location filter (client-side substring match on locationsText).
  --jobage <days>         Posted within N days, best-effort - Workday exposes only a
                          relative string ("Posted Today", "Posted 7 Days Ago", "Posted
                          30+ Days Ago"), parsed approximately. See SKILL.md.
  --page <n>              1-indexed page (10 results/page, applied after filtering). Default 1.
  --limit, -n <n>         Cap results emitted (client-side). Per-company fetch is capped at 20.
  --format <fmt>          json (default) | table | plain.

KNOWN COMPANIES
  ${Object.keys(COMPANIES).join(", ")}

EXAMPLES
  bun run src/cli.ts search -q "staff accountant" --format table
  bun run src/cli.ts search -c pwc -q "audit associate" --format table
  bun run src/cli.ts detail "gilead:/job/Ireland---Cork/Finance---Accounting-Manager_R0053891-1" --format plain

Best-effort - a single tenant's Akamai bot protection may block a request without
warning; that is never evidence of a robots.txt violation. Keep volume low.
`

async function main(): Promise<number> {
  const argv = process.argv.slice(2)
  const flags = parseFlags(argv)
  const cmd = (flags._ as string[])[0]

  if (!cmd || flags.help || flags.h) {
    process.stdout.write(HELP)
    return cmd ? 0 : 1
  }

  if (cmd === "search") {
    const fmt = (flags.format as string) || "json"

    const parseIntFlag = (name: string, raw: string | boolean | string[]): number | null => {
      const val = parseInt(raw as string, 10)
      if (isNaN(val)) {
        process.stderr.write(JSON.stringify({ error: `--${name} must be a number, got "${raw}"`, code: "BAD_ARG" }) + "\n")
        return null
      }
      return val
    }

    if (flags.jobage !== undefined) {
      const v = parseIntFlag("jobage", flags.jobage)
      if (v === null) return 1
      flags.jobage = String(v)
    }
    if (flags.page !== undefined) {
      const v = parseIntFlag("page", flags.page)
      if (v === null) return 1
      flags.page = String(v)
    }
    if (flags.limit !== undefined) {
      const v = parseIntFlag("limit", flags.limit)
      if (v === null) return 1
      flags.limit = String(v)
    }

    const opts: SearchOpts = {
      company: typeof flags.company === "string" ? flags.company : undefined,
      query: typeof flags.query === "string" ? flags.query : undefined,
      location: typeof flags.location === "string" ? flags.location : undefined,
      jobage: flags.jobage ? parseInt(flags.jobage as string, 10) : 9999,
      page: flags.page ? Math.max(1, parseInt(flags.page as string, 10)) : 1,
      limit: flags.limit ? parseInt(flags.limit as string, 10) : undefined,
      format: (["json", "table", "plain"].includes(fmt) ? fmt : "json") as SearchOpts["format"],
    }
    return runSearch(opts)
  }

  if (cmd === "detail") {
    const id = (flags._ as string[])[1]
    if (!id) {
      process.stderr.write(JSON.stringify({ error: "detail requires an <id|url>", code: "NO_ID" }) + "\n")
      return 1
    }
    const fmt = (flags.format as string) || "json"
    const opts: DetailOpts = {
      id,
      format: (fmt === "plain" ? "plain" : "json") as DetailOpts["format"],
    }
    return runDetail(opts)
  }

  process.stderr.write(JSON.stringify({ error: `Unknown command "${cmd}"`, code: "BAD_CMD" }) + "\n")
  return 1
}

main()
  .then((code) => process.exit(code))
  .catch((e) => {
    process.stderr.write(
      JSON.stringify({
        error: e instanceof Error ? e.message : String(e),
        code: "INTERNAL_ERROR",
      }) + "\n",
    )
    process.exit(1)
  })
