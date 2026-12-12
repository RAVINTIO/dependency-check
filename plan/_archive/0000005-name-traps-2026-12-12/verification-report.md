---
title: "Verification Report - 0000005-name-traps"
summary: "Each acceptance criterion checked by running the CLI and the scan against the live list and the live npm registry, and by named tests."
---
# Verification Report - 0000005-name-traps

## What ran

- The real CLI scanned 2 local lockfile folders, `traps` and `traps2`, in the scratchpad.
- The runs used the live popular list on `raw.githubusercontent.com` and the live registry at `registry.npmjs.org`.
- A probe script loaded the live list through `createPopularClient` and ran `runScan` with a list URL that answers 404.
- Each run had no GitHub token in the environment, and no repo file changed.
- Tests with an injected fetch covered the cases the live services cannot show, such as a 503.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-029 AC-1 one download | Probe on the live list | verified | 2 concurrent loads and 1 later load sent 1 request. The list held 23,000 names, with 5,000 in `top`. |
| REQ-029 AC-2 text only | Test | verified | `src/scanner/test/popular.test.mjs:106` reads a file with `process.exit(1)` and the process goes on. The live list contains no code. |
| REQ-029 AC-3 failure | Probe and test | verified | The 404 list URL got 1 request. `src/scanner/test/popular.test.mjs:137` rejects twice on a 503 with 1 request. |
| REQ-030 AC-1 one edit | CLI on `traps` | verified | `expresss` got warn 40, `name is one edit from popular package express`. |
| REQ-030 AC-2 separators | CLI on `traps` | verified | `crossenv` got warn 40 naming `cross-env`. Its registry identity findings also made it block. |
| REQ-030 AC-3 no false match | CLI on `traps2` and test | verified | The git entry `lodahs` got no typosquat finding. `src/scanner/test/name-traps.test.mjs:128` covers `preact`, a scoped name, and a 3-letter name. |
| REQ-031 AC-1 public twin | CLI on `traps` | verified | `debug` on a private host with another hash got warn 40, `name also exists on the public npm registry with other content`. |
| REQ-031 AC-2 mirror | CLI on `traps` | verified | `lodash` 4.17.21 on a mirror host with the public sha512 got no name traps finding. |
| REQ-031 AC-3 lookup off | CLI with `--no-public-lookup` | verified | `debug` and `internal-zz9-utils` got no name traps finding. |
| REQ-032 AC-1 token isolation | Probe | verified | The list request went through `osvFetch`. 0 feed requests carried an `Authorization` header, and the GitHub fetch got 0 calls. |
| REQ-032 AC-2 CLI flag | CLI and test | verified | With the flag, no confusion finding appeared. `src/scanner/test/cli.test.mjs:787` saw 0 registry requests for the private-host name. |
| REQ-032 AC-3 list failure | Probe | verified | With the 404 list URL, each covered entry got 1 info finding, `popular package list unavailable`. The git entry got none, and `runScan` returned normally. |
| Private name, unscoped | CLI on `traps` | verified | `internal-zz9-utils` got info 0, `name is not on the public npm registry: use a scope you own`. |
| Private name, scoped | CLI on `traps2` | verified | `@corpzz9/widgets` got info 0, with advice to claim the scope. |
