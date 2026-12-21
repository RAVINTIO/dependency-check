# Reputation check reference

> This doc lists the check that weighs the downloads and dependents of each young package. The [maintenance check reference](maintenance-checks.md) covers package upkeep. CI checks the JSDoc types of this code with strict `tsc` ([ADR-0097](adr/0097-strict-jsdoc-type-check.md)).

The checks in this reference serve npm, crates.io, Packagist, hex.pm, PyPI, Maven, Go, and Swift packages. They skip packages of other ecosystems ([ADR-0026](adr/0026-ecosystem-adapters-and-lockfile-search.md), [ADR-0070](adr/0070-crates-gems-reputation.md), [ADR-0071](adr/0071-packagist-nuget-reputation.md), [ADR-0072](adr/0072-pub-hex-reputation.md), [ADR-0073](adr/0073-depsdev-reputation.md), [ADR-0076](adr/0076-go-swift-reputation.md), [ADR-0077](adr/0077-pypi-weekly-downloads.md)).

## Reputation

The `reputation` check looks for fake popularity, such as heavy downloads on a package that nothing depends on.

- The check covers each package version that the registry identity check covers.
- Only a package created in the last 365 days gets the check. The packument `time.created` date gives the age.
- The check sends 1 registry search call per package name: `GET /-/v1/search?text={name}&size=5`.
- It reads the weekly downloads, the monthly downloads, and the dependents count of the result with the exact name.
- The dependents count gives the number of npm packages that depend on this one.

| Case | Decision | Points |
|------|----------|--------|
| The package is 30 days old or more, has 1,000 or more monthly downloads, and its weekly count exceeds half the monthly count | `warn` | 10 |
| The package has 10,000 or more weekly downloads and 0 dependents | `warn` | 10 |
| The registry serves no downloads, and the package is 90 days old or less with 0 dependents | `warn` | 5 |
| The source serves no downloads or dependents, and the package is 90 days old or less with 0 repo stars and 0 forks | `warn` | 5 |
| The search call fails | `info` | 0 |

- A normal package holds about a quarter of its monthly downloads in its last week.
- A package under 30 days old has a short month, so the spike case skips it. The registry identity check already warns on it.
- A CLI with a `bin`, or a platform binary with an `os` or `cpu` list, skips the 0-dependents case. Such packages seldom have dependents.
- A name the search does not return gives no finding. So does a name under 2 or over 64 characters, as the search refuses both.
- A 429, a 5xx answer, or a network failure stops later search calls in the run. Cloudflare limits the search rate, so a lockfile with many young packages can hit a 429.
- The reason never quotes the search answer.
- The Go stars case has tests that replay live deps.dev reads. To refresh them, run `node src/scanner/test/fixtures/live/record-go.mjs`. The Swift deps.dev fallback has tests that replay live reads. To refresh them, run `node src/scanner/test/fixtures/live/record-swift.mjs` (ADR-0089).

One case alone stays under the default warn threshold of 20. A young package with both cases scores 20 and warns.

To turn the check off, pass `--no-reputation`. The [usage guide](usage.md) lists every flag.
