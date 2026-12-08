# workday-cli

Zero-dependency CLI for searching jobs across a seeded list of companies that
use Workday as their applicant tracking system, via Workday's public CXS
(Candidate Experience Service) JSON API. No authentication required.

## Install

```bash
bun install
```

Only pulls dev-only types (`typescript`, `@types/bun`) — no runtime dependencies.

## Usage

```bash
bun run src/cli.ts search --help
bun run src/cli.ts search -q "staff accountant" --format table
bun run src/cli.ts detail "gilead:/job/Ireland---Cork/Finance---Accounting-Manager_R0053891-1" --format plain
```

See the parent `SKILL.md` for the full command reference and `url-reference.md`
for the API's response shape.

## Test

```bash
bun run test        # bun test --timeout 30000
bun run typecheck    # tsc --noEmit
```

`tests/smoke.test.ts` hits the live API (no mocks) — it needs network access
and will fail if Workday changes the response shape, a seeded tenant's Akamai
protection blocks the request, or a seeded company's board goes away.
