import { describe, expect, test } from "bun:test";
import { runCLI, parseJSON } from "./helpers.js";

describe("workday-search smoke tests", () => {
  test("search returns results with non-null id/title/url", async () => {
    const result = await runCLI(["search", "-c", "gilead", "-q", "accountant", "--limit", "5", "--format", "json"]);
    const json = parseJSON<{ meta: { count: number }; results: { id: string; title: string; url: string }[] }>(result);
    expect(json.results.length).toBeGreaterThan(0);
    for (const job of json.results) {
      expect(job.id).toBeTruthy();
      expect(job.title).toBeTruthy();
      expect(job.url).toContain("myworkdayjobs.com");
    }
  });

  test("detail returns readable description for a real posting", async () => {
    const search = await runCLI(["search", "-c", "gilead", "-q", "accountant", "--limit", "1", "--format", "json"]);
    const json = parseJSON<{ results: { id: string }[] }>(search);
    expect(json.results.length).toBeGreaterThan(0);
    const detail = await runCLI(["detail", json.results[0].id, "--format", "plain"]);
    expect(detail.exitCode).toBe(0);
    expect(detail.stdout.length).toBeGreaterThan(0);
    expect(detail.stdout).not.toContain("<p>");
  });

  test("unknown company exits 1 with a JSON error on stderr", async () => {
    const result = await runCLI(["search", "-c", "not-a-real-company-xyz", "--format", "json"]);
    expect(result.exitCode).toBe(1);
    const err = JSON.parse(result.stderr);
    expect(err.code).toBe("UNKNOWN_COMPANY");
  });

  test("bogus flag on detail with no id exits 1 with a JSON error on stderr", async () => {
    const result = await runCLI(["detail"]);
    expect(result.exitCode).toBe(1);
    const err = JSON.parse(result.stderr);
    expect(err.code).toBe("NO_ID");
  });
});
