---
title: "Acceptance Evidence - 0000052-pnpm-yarn-berry"
summary: "Checks, security findings, execution evidence, and the docs pass for the pnpm and Yarn 2+ lockfile row."
---
# Acceptance Evidence - 0000052-pnpm-yarn-berry

## Checks

- Clean-clone `npm test`: 1308 passed, 0 failed. The baseline check found no new failures.
- No lint or typecheck step exists. Archetype gates: none installed.
- `docs-check ship`: ok. `consistency-check`: clean.
- Self-corrections: 3 rework cycles from the code review. Each fix landed with a failing test first.

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-068 | `yaml-subset.test.mjs` AC-1 to AC-3, NFR-076 |
| REQ-069 | `pnpm-lock.test.mjs` AC-1 to AC-3, NFR-074. `scan.test.mjs` search skips |
| REQ-070 | `yarn-berry.test.mjs` AC-1 to AC-3 and review fixes. `yarn-lock.test.mjs` Berry route |
| REQ-071 | `score.test.mjs` AC-1 and AC-3. `registry-identity.test.mjs` AC-2 |

## Security

- No critical or high finding. Overall risk: low.
- S-005, medium: pnpm and Yarn 2+ packages skip registry identity, as the lockfile names no registry. ADR-0028 records it.

## Execution

- vite `pnpm-lock.yaml`: 1217 packages, 152 direct, 766 dev, exit 0.
- Yarn Berry `yarn.lock`: 1868 packages, 16 direct, workspace note, 8 OSV blocks, exit 1. Each package holds a 0-point Yarn 2+ hash finding.
- A pnpm file with an anchor exits 4 with `YAML line 2: anchor is not supported`.
- A pnpm 11 file exits 4 with `pnpm lockfile version 13.0 is not supported`. Backlog 0000054 and roadmap row 0000054 hold it.
- Not verifiable: a GitHub-mode scan, as the session proxy refuses GitHub API repo reads.

## Docs edit pass

7 docs changed, 1 cycle, 1 edit. `prose-check` exit 0.
