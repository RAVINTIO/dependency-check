# Licence check reference

> This doc lists the check that weighs each package licence, and the SBOM file each scan writes. The [usage guide](usage.md) lists the flags. CI checks the JSDoc types of this code with strict `tsc` ([ADR-0097](adr/0097-strict-jsdoc-type-check.md)).

The `licence` check serves npm, PyPI, Go, Rust, Ruby, PHP, .NET, Java, Swift, Dart, Elixir, R, Haskell, GitHub Actions, and C++ packages. The other checks in this reference serve npm packages only. They skip packages of other ecosystems ([ADR-0026](adr/0026-ecosystem-adapters-and-lockfile-search.md)).

## Licence

The `licence` check weighs the licence each package version declares.

- The check reads the `license` field of the lockfile entry first.
- If the entry has none, the check reads the registry manifest of that version.
- An entry from outside the npm registry gets no registry call. It keeps only its lockfile licence.
- If the registry call fails, the check uses the lockfile licence alone.
- A C++ package takes the licence of its ConanCenter recipe or vcpkg port ([ADR-0045](adr/0045-cpp-inventory.md)).
- A PyPI package takes the licence of its PyPI release. The check reads the licence expression first, then a licence id, then the licence classifiers joined by `OR`, then the raw text ([ADR-0053](adr/0053-pypi-registry-checks.md)).
- A Go module, crate, NuGet, or Maven package takes the licences that deps.dev lists for its version, joined by `AND` ([ADR-0054](adr/0054-go-registry-checks.md), [ADR-0055](adr/0055-rust-registry-checks.md), [ADR-0058](adr/0058-dotnet-registry-checks.md), [ADR-0059](adr/0059-java-registry-checks.md)). A Swift pin on GitHub or a GitHub Action takes the licence of its deps.dev project record ([ADR-0060](adr/0060-swift-registry-checks.md), [ADR-0067](adr/0067-actions-registry-checks.md)). A Dart package takes its pub.dev `license:` tags, joined by `AND` ([ADR-0061](adr/0061-dart-registry-checks.md)). A Hex package takes its hex.pm licences, joined by `AND` ([ADR-0062](adr/0062-hex-registry-checks.md)). An R package takes the SPDX form of its `DESCRIPTION` licence ([ADR-0068](adr/0068-cran-registry-checks.md)). A Haskell package takes the SPDX form of its cabal licence ([ADR-0069](adr/0069-hackage-registry-checks.md)).
- A gem from `rubygems.org` takes the licences that RubyGems lists for its version, joined by `OR` ([ADR-0056](adr/0056-ruby-registry-checks.md)). A PHP package takes the licence from its `composer.lock` entry, with no request ([ADR-0057](adr/0057-php-registry-checks.md)).
- If the PyPI, deps.dev, or RubyGems call fails, the package gets no licence finding.
- The check reads SPDX expressions with `AND`, `OR`, `WITH`, and parentheses.

| Case | Decision | Points |
|------|----------|--------|
| The package declares no licence | `warn` | 10 |
| The licence reads `SEE LICENSE IN` a file | `warn` | 10 |
| The licence reads `UNLICENSED` | `warn` | 20 |
| The licence expression does not parse | `warn` | 10 |
| The licence sits outside the approved and review lists | `warn` | 20 |
| The licence sits on the review list | `warn` | 10 |
| The previous release had an approved licence and this one does not | `warn` | 10 |

- The approved list holds permissive licences, such as MIT, ISC, Apache-2.0, and the BSD licences.
- The review list holds weak copyleft licences, such as LGPL, MPL, and EPL.
- Strong copyleft licences, such as GPL and AGPL, sit outside both lists.
- An `OR` expression takes its best choice. An `AND` expression takes its worst part.
- A `WITH` exception keeps the tier of its licence.
- The previous-release finding adds to any other finding. A missing licence counts as not approved.
- The reason never quotes the licence text.

To approve a licence for one scan, pass `--allow-licence ID`. Repeat the flag for each id. The approved ids also apply to the previous release.

## SBOM

Each scan writes 1 CycloneDX 1.5 JSON SBOM per scanned repo, next to the report.

- The file name takes the report name, then `-sbom-`, the repo slug, and `.cdx.json`.
- The slug keeps letters, digits, dots, and hyphens from the repo name.
- Each file gets mode 0600, and the writer never replaces a file.
- On a name clash, the writer adds a suffix from `-1` to `-99`.
- The scan prints an `SBOM:` line with each path.
- If an SBOM write fails, the scan removes the SBOM files it made and exits 2. The report files stay.

Each component holds the package name, version, and purl. Each purl takes its ecosystem's type, such as `pkg:maven` or `pkg:conan`. The component adds hashes and licences when the lockfile has them.

- The hashes come from the lockfile integrity, in hex.
- An id on the approved or review list becomes a `license.id`. Other single ids become a `license.name`.
- A compound expression becomes an `expression`, with its operators in upper case.
- Text that does not parse becomes a `license.name`.
- A name and version that the lockfile holds twice gives 1 component.

To skip the SBOM files, pass `--no-sbom`.

## VEX and SARIF files

Each scan also writes 1 CycloneDX 1.5 VEX file and 1 SARIF file per scanned repo, in the same way as the SBOM.

- The VEX file name uses `-vex-` and `.cdx.json`. It lists each advisory once, with the packages it affects (ADR-0081).
- A KEV listing or a malware label gives state `exploitable`. Any other advisory gives `in_triage`, as the scanner reads no call paths.
- The SARIF file name uses `-sarif-` and `.sarif`. Each warn or block finding becomes one result on its lockfile (ADR-0080).
- To skip them, pass `--no-vex` or `--no-sarif`.
