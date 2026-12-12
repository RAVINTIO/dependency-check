---
title: "ADR 0018: Source diff rules"
summary: "How the scanner compares a verified tarball with its source commit, and which absent files warn."
status: "accepted"
component: "scanner"
version: "0.7.0"
---
# ADR-0018 - Source diff rules

**Feature:** 0000033-source-diff
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-12T15:32:19Z

## Context

The north star asks the scanner to compare the published tarball with the tagged source, and to flag files that appear only in the tarball. Builds add files that the source never holds, such as `dist/`. A plain path diff warns on almost every built package. Verified provenance (ADR-0017) names the exact repo and commit, so the comparison has a trusted target.

## Decision

- Only a version whose provenance verifies, with a GitHub signer repo and a source commit, gets the diff.
- The source commit comes from the Fulcio source repository digest extension, not from the statement.
- The scanner downloads the tarball from the npm registry and checks its sha512 before it unzips it. It lists the files in memory and never writes them.
- The source tree comes from the GitHub trees API at that commit, with the scan's token when it has one.
- The package folder is the `repository.directory` when a second sign backs it, else a strong file match, else a folder whose `package.json` name matches.
  - The second sign is the best file match or a matching `package.json` name.
  - A strong match holds at least half the tarball files. esbuild showed that one shared `bin/` file picks the wrong folder.
  - The check reads 20 names at most.
- An absent file warns with 40 points when its source folder holds a file with the same extension. The root has no special rule.
  - Live probes found built root scripts in zod and esbuild, and a built `compiler/index.js` in svelte. A root script rule flagged all three.
  - A compiled script passes when the commit holds its TypeScript beside it or under `src/`, as lucide-react builds it.
- The tarball reader follows npm's extract. It drops empty and `.` path segments, skips a damaged header, and reads type 7 entries as files.
- Type declarations, source maps, build info files, and npm's own files never count. A folder that the source lacks counts as build output.
- One finding per version gives the count of flagged files. Reasons never quote a tarball path.
- A failed download, tree call, or folder search gives a 0-point info finding. A rate limit stops later tree calls in the run.
- A `--no-source-diff` flag skips every download.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Flag every absent file | Catches a file in a build folder | Warns on almost every built package | Noise hides the real signal |
| Compare file contents | Catches a changed file | Built files differ from their sources | It needs the build itself |
| Diff against the latest tag | Works without provenance | A tag can move, and the build may differ | Provenance names the exact commit |
| Clone the repo | No API limit | Needs git and disk, and slows the scan | The trees API answers in one call |
| Block on a flagged file | Stops an injected file at once | A build that writes beside source blocks | A warn asks for review |

## Affected Components

| Component | Impact |
|-----------|--------|
| scanner | Adds the tarball reader, the source tree client, the `source-diff` check, and the `--no-source-diff` flag. The verifier returns the commit, and the registry cache keeps the folder. |

## Consequences

**Positive:**
- A file injected beside the source of a verified package warns.
- A publisher can't hide an injected file behind a false `repository.directory`.

**Negative:**
- Each verified version costs a tarball download and a tree call.
- The check reference outgrew its 1,200-word limit. The build provenance and source diff rules moved to `docs/provenance-checks.md`, with its own manifest.

**Risks:**
- A build that writes beside the source warns on a clean package (R-047).
- A file in a folder that the source lacks, or with an extension the folder lacks, passes as build output. An example is a root `install.js` beside only `.ts` files. An install script can still run it. The release behaviour check on install scripts covers that gap (roadmap row 0000008).

## Related ADRs

- ADR-0002 - rules out an npm tar package
- ADR-0011 - applies the run-wide failure rule to tree calls
- ADR-0017 - gives the verified repo and commit
