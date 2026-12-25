// req-177: one shared-baseline RED marker for parallel subagent units (backlog 0000111).
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { runScript, tempDir } from "./helpers.mjs";

const LOG_HEAD = `# Build Log

## Phase Log

### P2: Implement

| Field | Value |
|-------|-------|
| Start | \`2026-01-01T10:00:00Z\` |
| End | \`2026-01-01T10:20:00Z\` |
| Wall clock | \`20\` |
`;

const plan = (batches) => `## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
${Object.entries(batches).map(([u, b]) => `| ${u} | none | a.mjs | ${b} | none | none |`).join("\n")}
`;

function setup(t, lines, batches = { U1: 1, U2: 1, U3: 1 }) {
  const dir = tempDir(t);
  const cur = join(dir, "plan", "current");
  mkdirSync(cur, { recursive: true });
  writeFileSync(join(cur, "build-log.md"), `${LOG_HEAD}${lines.join("\n")}\n`);
  writeFileSync(join(cur, "execution-plan.md"), plan(batches));
  return { dir, log: join(cur, "build-log.md") };
}

const findingsOf = (dir, log) => runScript("scripts/build-log-check.mjs", [log], { cwd: dir }).stdout;
const about = (out) => out.split("\n").filter((l) => /shared baseline|Batched markers|has no earlier "RED/i.test(l));
const done = (u, tier, t) => `- GREEN: ${u} (2026-01-01T10:1${t}:00Z)\n- Done: ${u} (test, ${tier}, medium, 2026-01-01T10:1${t}:00Z)`;

test("the mark script writes one shared line for 2 or more units", (t) => {
  const { dir, log } = setup(t, []);
  const env = { RAVINTIO_MARK_CLOCK: "2026-01-01T10:05:00Z" };
  const r = runScript("scripts/build-log-mark.mjs", ["RED", "U1,U2, U3", "--shared", "--log", log], { cwd: dir, env });
  assert.equal(r.status, 0, r.stderr);
  assert.match(readFileSync(log, "utf8"), /^- RED: U1, U2, U3 \(shared baseline, 2026-01-01T10:05:00Z\)$/m);
});

test("the mark script refuses a shared line with 1 unit or another kind", (t) => {
  const { dir, log } = setup(t, []);
  const env = { RAVINTIO_MARK_CLOCK: "2026-01-01T10:05:00Z" };
  for (const args of [["RED", "U1", "--shared"], ["GREEN", "U1,U2", "--shared"], ["RED", "U1,,U1", "--shared"]]) {
    const r = runScript("scripts/build-log-mark.mjs", [...args, "--log", log], { cwd: dir, env });
    assert.equal(r.status, 2, args.join(" "));
  }
  assert.equal(readFileSync(log, "utf8").includes("shared"), false);
});

test("the check accepts a shared line for subagent units in one batch", (t) => {
  const lines = ["- RED: U1, U2, U3 (shared baseline, 2026-01-01T10:05:00Z)", done("U1", "subagent", 1), done("U2", "subagent", 2), done("U3", "subagent", 3)];
  const { dir, log } = setup(t, lines);
  assert.deepEqual(about(findingsOf(dir, log)), []);
});

test("the check flags a shared line with an inline unit", (t) => {
  const lines = ["- RED: U1, U2 (shared baseline, 2026-01-01T10:05:00Z)", done("U1", "subagent", 1), done("U2", "inline", 2)];
  const { dir, log } = setup(t, lines, { U1: 1, U2: 1 });
  assert.deepEqual(about(findingsOf(dir, log)), ['  ✖ Unit U2: a shared baseline RED marker needs a "subagent" Done line']);
});

test("the check flags shared units from two batches, or missing from the plan", (t) => {
  const lines = ["- RED: U1, U2, U4 (shared baseline, 2026-01-01T10:05:00Z)", done("U1", "subagent", 1), done("U2", "subagent", 2), done("U4", "subagent", 4)];
  const { dir, log } = setup(t, lines, { U1: 1, U2: 2 });
  assert.deepEqual(about(findingsOf(dir, log)), [
    "  ✖ Shared baseline U1, U2, U4: the units sit in batches 1, 2, none of the concurrency plan",
  ]);
});

test("the check still flags 3 separate RED lines with one time", (t) => {
  const lines = ["U1", "U2", "U3"].map((u) => `- RED: ${u} (2026-01-01T10:05:00Z)`).concat([done("U1", "subagent", 1), done("U2", "subagent", 2), done("U3", "subagent", 3)]);
  const { dir, log } = setup(t, lines);
  assert.equal(about(findingsOf(dir, log)).length, 1);
  assert.match(about(findingsOf(dir, log))[0], /Batched markers: 3 units share the time 2026-01-01T10:05:00Z/);
});
