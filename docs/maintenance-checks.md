# Maintenance check reference

> This doc lists the check that weighs package upkeep. The [check reference](checks.md) covers the other network checks. CI checks the JSDoc types of this code with strict `tsc` ([ADR-0097](adr/0097-strict-jsdoc-type-check.md)).

The check in this reference serves npm, PyPI, Go, Rust, Ruby, PHP, .NET, Java, Swift, Dart, Elixir, and C++ packages. It skips packages of other ecosystems ([ADR-0026](adr/0026-ecosystem-adapters-and-lockfile-search.md)).

A C++ package has no packument. The check reads the GitHub homepage of its ConanCenter recipe or vcpkg port. It gives the archived and low-score findings only ([ADR-0045](adr/0045-cpp-inventory.md)).

The check reads each PyPI release from `pypi.org`. A yanked release warns with 30 points. The check reads the Scorecard of a GitHub project URL, as for C++. A failed PyPI call gives an info finding ([ADR-0053](adr/0053-pypi-registry-checks.md)).

A Go module, crate, NuGet, or Maven package reads its version from deps.dev. A deprecated or yanked version warns with 30 points. A GitHub source repo gets the Scorecard checks. A failed call gives an info finding ([ADR-0054](adr/0054-go-registry-checks.md), [ADR-0055](adr/0055-rust-registry-checks.md), [ADR-0058](adr/0058-dotnet-registry-checks.md), [ADR-0059](adr/0059-java-registry-checks.md)). A Swift pin on GitHub gets the Scorecard checks from the same project record ([ADR-0060](adr/0060-swift-registry-checks.md)). A discontinued Dart package or a retracted version warns with 30 points ([ADR-0061](adr/0061-dart-registry-checks.md)). A retired Hex version also warns with 30 points ([ADR-0062](adr/0062-hex-registry-checks.md)). A CRAN package that CRAN answers 404 for, while the r-hub mirror still serves it, warns `package archived on CRAN` with 30 points ([ADR-0078](adr/0078-cran-direct.md)).

A gem from `rubygems.org` reads its version from RubyGems. A 404 for that version means the owner yanked or removed it. The check then warns with 30 points. A GitHub source repo gets the Scorecard checks ([ADR-0056](adr/0056-ruby-registry-checks.md)).

A PHP package from a public host reads its Packagist metadata. If Packagist marks the package abandoned, the check warns with 30 points. A GitHub source repo gets the Scorecard checks. A package from a private host gets no request ([ADR-0057](adr/0057-php-registry-checks.md)).

## Maintenance health

The `maintenance-health` check weighs signs that a package has lost its upkeep. No single sign blocks. Each adds points, and the sum sets the decision.

- The check covers each package version that the registry identity check covers.
- It reads the deprecation mark and the maintainer list from the npm packument it already holds.
- For a version whose `repository` field names a GitHub repo, it reads the OpenSSF Scorecard from deps.dev.
- deps.dev gets one call per repo per run, with no token.

| Case | Decision | Points |
|------|----------|--------|
| The publisher deprecated the version on npm | `warn` | 30 |
| The Scorecard `Maintained` check reads `project is archived` | `warn` | 30 |
| The `Maintained` score is 0, and the newest release is over 730 days old | `warn` | 5 |
| The package has exactly 1 npm maintainer | `warn` | 5 |
| The Scorecard overall score is 0 or more and below 3 | `warn` | 5 |
| The deps.dev lookup fails | `info` | 0 |

- An archived repo never adds the idle points too.
- A Scorecard over 365 days old counts for nothing.
- A repo that deps.dev does not know, or a host other than GitHub, adds nothing.
- The reason never quotes the deprecation text, because the publisher controls that text.
- After a deps.dev 429, 5xx, timeout, or network failure, the check sends no more calls in that run.
- The newest release comes from the packument `time` map. A package with no release date never counts as idle.

A deprecated package with an archived repo scores 60 and warns. An idle repo with a sole maintainer and a low Scorecard scores 15 and passes. At the default warn threshold of 20, the weak signs matter only when other findings add at least 5 points.
