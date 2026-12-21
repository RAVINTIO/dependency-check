---
title: "Go modules"
summary: "The Go files the scanner reads, how each module gets its flags and hash, and which checks run."
---
# Go modules

The Go adapter reads each `go.mod` file and the `go.sum` beside it. [ADR-0031](adr/0031-go-adapter.md) records the design. CI checks the JSDoc types of this code with strict `tsc` ([ADR-0097](adr/0097-strict-jsdoc-type-check.md)).

## Records

- Each `require` line gives one module record. A line marked `// indirect` reads transitive. Every other line reads direct.
- No Go module reads dev, as Go has no dev dependencies.
- A `replace` to another module swaps the path and version. A `replace` to a local folder drops the module.
- The `toolchain` directive gives a `stdlib` record for the Go standard library. With no `toolchain` line, the `go` directive gives it.
- A directive the parser does not know makes the file unread. The reason names the line.
- A `go.mod` older than Go 1.17 omits indirect modules, so only its direct modules scan.

## Hashes

Each module takes its `h1:` hash from `go.sum`. That hash covers the module's file tree, so the SBOM lists no hash for it. If `go.sum` is missing, every module except `stdlib` warns for a missing hash, and the lockfile entry notes why.

## Checks

Go modules get these results:

- `known-vulnerability`, with OSV ecosystem `Go`. The `stdlib` record gets the standard library advisories.
- `integrity-missing`, which warns when a module has no `h1:` hash. The `stdlib` record needs none.
- A `pkg:golang` component in the SBOM.
- `licence` and `maintenance-health`, from the deps.dev version data ([ADR-0054](adr/0054-go-registry-checks.md)).

The registry and source checks serve npm only. The reputation check reads the first publish time of each module from deps.dev. A module on `github.com` first published in the last 365 days also reads the stars and forks of its repo from deps.dev. A module 90 days old or less whose repo has 0 stars and 0 forks warns at 5 points ([ADR-0076](adr/0076-go-swift-reputation.md)).
