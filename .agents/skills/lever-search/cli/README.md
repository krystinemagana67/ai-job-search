# lever-cli

Zero-dependency CLI for searching jobs across a seeded list of companies that
use Lever as their applicant tracking system, via Lever's public
`api.lever.co` JSON API. No authentication required.

## Install

```bash
bun install
```

Only pulls dev-only types (`typescript`, `@types/bun`) — no runtime dependencies.

## Usage

```bash
bun run src/cli.ts search --help
bun run src/cli.ts search -q "accountant" --format table
bun run src/cli.ts detail "hcvt:015b946a-1a74-4165-b0ca-6b69f5df7ddd" --format plain
```

See the parent `SKILL.md` for the full command reference and `url-reference.md`
for the API's response shape — note the case-sensitivity warning there before
adding a new company.

## Test

```bash
bun run test        # bun test --timeout 30000
bun run typecheck    # tsc --noEmit
```

`tests/smoke.test.ts` hits the live API (no mocks) — it needs network access
and will fail if Lever changes the response shape or a seeded company's board
goes away.
