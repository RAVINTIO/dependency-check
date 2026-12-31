---
title: "Roadmap"
north-star: "plan/north-star.md"
---
# Roadmap

> The agent writes this file from `plan/north-star.md` and keeps it current. The human may read it, reorder rows, or drop rows at any time. The agent reads it again before each feature pick.

## Features

Status takes `planned`, `active`, `shipped`, or `dropped`. The agent picks the first `planned` row in order.

| Order | Feature id | Title | Outcome towards the north star | Status | PR |
|-------|-----------|-------|-------------------------------|--------|----|
| 1 | 0000001-scan-skeleton | Scan skeleton | A CLI lists every repo across the human's organisations, reads each npm lockfile, and writes an auditable allow, warn, or block decision per dependency version | shipped | [#1](https://github.com/RAVINTIO/dependency-check/pull/1) |
| 2 | 0000002-known-vulnerabilities | Known vulnerabilities | Each version is checked against OSV advisories and MAL- malicious-package entries, and a fix version is reported | shipped | [#2](https://github.com/RAVINTIO/dependency-check/pull/2) |
| 3 | 0000003-exploit-priority | Exploit priority | Vulnerability weight uses the EPSS score and the CISA Known Exploited Vulnerabilities list, and flags a breaking-change upgrade | shipped | [#3](https://github.com/RAVINTIO/dependency-check/pull/3) |
| 4 | 0000024-bug-hunt-round-1 | Bug hunt round 1 | Fresh reviewers test every module and explore edge cases. Each confirmed bug gets a failing test and a fix | shipped | [#4](https://github.com/RAVINTIO/dependency-check/pull/4) |
| 5 | 0000025-bug-hunt-round-2 | Bug hunt round 2 | Fresh reviewers test every module and explore edge cases. Each confirmed bug gets a failing test and a fix | shipped | [#5](https://github.com/RAVINTIO/dependency-check/pull/5) |
| 6 | 0000026-bug-hunt-round-3 | Bug hunt round 3 | Fresh reviewers test every module and explore edge cases. Each confirmed bug gets a failing test and a fix | shipped | [#6](https://github.com/RAVINTIO/dependency-check/pull/6) |
| 7 | 0000027-bug-hunt-round-4 | Bug hunt round 4 | Fresh reviewers test every module and explore edge cases. Each confirmed bug gets a failing test and a fix | shipped | [#7](https://github.com/RAVINTIO/dependency-check/pull/7) |
| 8 | 0000028-bug-hunt-round-5 | Bug hunt round 5 | Fresh reviewers test every module and explore edge cases. Each confirmed bug gets a failing test and a fix | shipped | [#8](https://github.com/RAVINTIO/dependency-check/pull/8) |
| 9 | 0000004-registry-identity | Registry identity | The package exists in the registry, the lockfile hash matches, and versions under N days old are flagged | shipped | [#9](https://github.com/RAVINTIO/dependency-check/pull/9) |
| 10 | 0000005-name-traps | Name traps | Typosquatting distance to popular names and dependency confusion for private names are flagged | shipped | [#10](https://github.com/RAVINTIO/dependency-check/pull/10) |
| 11 | 0000006-build-provenance | Build provenance | npm provenance is verified against its Sigstore signature, the lockfile hash, and the source repo, and a dropped attestation is flagged | shipped | [#11](https://github.com/RAVINTIO/dependency-check/pull/11) |
| 12 | 0000033-source-diff | Source diff | Files in the published tarball that are absent from the source commit named by provenance are flagged | shipped | [#12](https://github.com/RAVINTIO/dependency-check/pull/12) |
| 13 | 0000007-maintenance-health | Maintenance health | Activity, bus factor, deprecated or archived flags, and the OpenSSF Scorecard feed the score through deps.dev | shipped | [#13](https://github.com/RAVINTIO/dependency-check/pull/13) |
| 14 | 0000008-release-behaviour | Release behaviour | Each version is compared with the previous one for install scripts, publisher changes, and size or dependency jumps | shipped | [#14](https://github.com/RAVINTIO/dependency-check/pull/14) |
| 15 | 0000009-capability-diff | Capability diff | New network, filesystem, child-process, or eval use, new obfuscation, and oversized patch releases are flagged | shipped | [#15](https://github.com/RAVINTIO/dependency-check/pull/15) |
| 16 | 0000010-reputation | Reputation | Downloads and dependents are judged against package age, and download spikes on new packages are flagged | shipped | [#16](https://github.com/RAVINTIO/dependency-check/pull/16) |
| 17 | 0000011-licence-sbom | Licence and SBOM | Licences are checked against an approved list and for change since approval, and a CycloneDX SBOM is written per repo | shipped | [#17](https://github.com/RAVINTIO/dependency-check/pull/17) |
| 18 | 0000012-policy-reachability | Policy and reachability | An allowlist, unused-dependency detection, transitive depth weighting, and vulnerable-function reachability apply | shipped | [#18](https://github.com/RAVINTIO/dependency-check/pull/18) |
| 19 | 0000034-ecosystem-adapters | Ecosystem adapters | An adapter interface splits npm parsing from the checks, the scan finds lockfiles in any folder, workspace entries count as direct, and an all-skip scan exits non-zero | shipped | [#20](https://github.com/RAVINTIO/dependency-check/pull/20) |
| 20 | 0000035-npm-lockfile-forms | npm lockfile forms | The npm adapter reads npm 6 lockfiles, `npm-shrinkwrap.json`, and classic `yarn.lock` files, with `package.json` for direct and dev flags | shipped | [#21](https://github.com/RAVINTIO/dependency-check/pull/21) |
| 21 | 0000052-pnpm-yarn-berry | pnpm and Yarn Berry | The npm adapter reads `pnpm-lock.yaml` and Yarn 2+ `yarn.lock` files through a YAML subset reader | shipped | [#22](https://github.com/RAVINTIO/dependency-check/pull/22) |
| 22 | 0000054-pnpm-11-lockfile | pnpm 11 lockfiles | The npm adapter reads pnpm 11 lockfiles, `lockfileVersion` 13.0, with `projects` and catalog specifiers | shipped | [#23](https://github.com/RAVINTIO/dependency-check/pull/23) |
| 23 | 0000036-python | Python | A PyPI adapter reads `poetry.lock`, `uv.lock`, `Pipfile.lock`, and pinned requirements, and runs every check its data allows | shipped | [#24](https://github.com/RAVINTIO/dependency-check/pull/24) |
| 24 | 0000037-go | Go | A Go adapter reads `go.mod` and `go.sum`, and runs every check its data allows | shipped | [#25](https://github.com/RAVINTIO/dependency-check/pull/25) |
| 25 | 0000038-rust | Rust | A crates.io adapter reads `Cargo.lock`, and runs every check its data allows | shipped | [#26](https://github.com/RAVINTIO/dependency-check/pull/26) |
| 26 | 0000039-ruby | Ruby | A RubyGems adapter reads `Gemfile.lock`, and runs every check its data allows | shipped | [#27](https://github.com/RAVINTIO/dependency-check/pull/27) |
| 27 | 0000040-php | PHP | A Packagist adapter reads `composer.lock`, and runs every check its data allows | shipped | [#28](https://github.com/RAVINTIO/dependency-check/pull/28) |
| 28 | 0000041-dotnet | .NET | A NuGet adapter reads `packages.lock.json`, and runs every check its data allows | shipped | [#29](https://github.com/RAVINTIO/dependency-check/pull/29) |
| 29 | 0000042-java-gradle | Java with Gradle | A Maven Central adapter reads `gradle.lockfile`, and runs every check its data allows | shipped | [#30](https://github.com/RAVINTIO/dependency-check/pull/30) |
| 30 | 0000043-java-maven | Java with Maven | The Maven resolver lists the full tree of a `pom.xml` project, and a scan without the resolver skips the repo with a reason | shipped | [#31](https://github.com/RAVINTIO/dependency-check/pull/31) |
| 31 | 0000044-swift | Swift | A SwiftPM adapter reads `Package.resolved`, and runs every check its data allows | shipped | [#32](https://github.com/RAVINTIO/dependency-check/pull/32) |
| 32 | 0000045-dart | Dart | A pub.dev adapter reads `pubspec.lock`, and runs every check its data allows | shipped | [#33](https://github.com/RAVINTIO/dependency-check/pull/33) |
| 33 | 0000046-github-actions | GitHub Actions | Workflow `uses:` lines get the vulnerability and policy checks, and an action pinned to a tag instead of a commit warns | shipped | [#34](https://github.com/RAVINTIO/dependency-check/pull/34) |
| 34 | 0000047-elixir | Elixir | A Hex adapter reads `mix.lock`, and runs every check its data allows | shipped | [#35](https://github.com/RAVINTIO/dependency-check/pull/35) |
| 35 | 0000048-scala | Scala | An sbt adapter lists the resolved Maven Central tree, and runs every check its data allows | shipped | [#36](https://github.com/RAVINTIO/dependency-check/pull/36) |
| 36 | 0000049-r | R | A CRAN adapter reads `renv.lock`, and runs every check its data allows | shipped | [#37](https://github.com/RAVINTIO/dependency-check/pull/37) |
| 37 | 0000050-haskell | Haskell | A Hackage adapter reads `cabal.project.freeze` and Stack lockfiles, and runs every check its data allows | shipped | [#38](https://github.com/RAVINTIO/dependency-check/pull/38) |
| 38 | 0000051-cpp-inventory | C++ inventory | Conan and vcpkg manifests feed the SBOM, licence, and maintenance checks, and each package shows a not-assessed vulnerability mark | shipped | [#39](https://github.com/RAVINTIO/dependency-check/pull/39) |
| 39 | 0000069-stackage-snapshot-read | Stackage snapshot read | Stack projects get records for the packages of their resolver snapshot | shipped | [#41](https://github.com/RAVINTIO/dependency-check/pull/41) |
| 40 | 0000053-yarn-workspace-manifests | Yarn workspace manifests | Yarn workspace members get direct and dev flags from their own `package.json` | shipped | [#42](https://github.com/RAVINTIO/dependency-check/pull/42) |
| 41 | 0000068-bioconductor-packages | Bioconductor packages | Bioconductor packages in `renv.lock` get records and OSV results under `Bioconductor` | shipped | [#43](https://github.com/RAVINTIO/dependency-check/pull/43) |
| 42 | 0000070-vcpkg-baseline-resolution | vcpkg baseline resolution | vcpkg ports without an override get the exact version their baseline pins | shipped | [#44](https://github.com/RAVINTIO/dependency-check/pull/44) |
| 43 | 0000065-action-commit-lookup | Action commit lookup | Actions pinned to a commit SHA get the tag that names it, for the vulnerability match | shipped | [#45](https://github.com/RAVINTIO/dependency-check/pull/45) |
| 44 | 0000062-maven-github-mode | Maven resolution in GitHub mode | A GitHub-mode scan resolves `pom.xml` projects with the Maven resolver | shipped | [#46](https://github.com/RAVINTIO/dependency-check/pull/46) |
| 45 | 0000055-pypi-registry-checks | PyPI registry checks | PyPI packages get the registry, release, and reputation checks | shipped | [#47](https://github.com/RAVINTIO/dependency-check/pull/47) |
| 46 | 0000056-go-registry-checks | Go registry checks | Go modules get the registry, release, and reputation checks | shipped | [#48](https://github.com/RAVINTIO/dependency-check/pull/48) |
| 47 | 0000057-rust-registry-checks | Rust registry checks | crates.io packages get the registry, release, and reputation checks | shipped | [#49](https://github.com/RAVINTIO/dependency-check/pull/49) |
| 48 | 0000058-ruby-registry-checks | Ruby registry checks | RubyGems packages get the registry, release, and reputation checks | shipped | [#50](https://github.com/RAVINTIO/dependency-check/pull/50) |
| 49 | 0000059-php-registry-checks | PHP registry checks | Packagist packages get the registry, release, and reputation checks | shipped | [#51](https://github.com/RAVINTIO/dependency-check/pull/51) |
| 50 | 0000060-dotnet-registry-checks | .NET registry checks | NuGet packages get the registry, release, and reputation checks | shipped | [#52](https://github.com/RAVINTIO/dependency-check/pull/52) |
| 51 | 0000061-java-registry-checks | Java registry checks and hashes | Maven Central packages get the registry checks and artifact hashes | shipped | [#53](https://github.com/RAVINTIO/dependency-check/pull/53) |
| 52 | 0000063-swift-registry-checks | Swift registry checks | Swift packages get the checks their Git hosts allow | shipped | [#54](https://github.com/RAVINTIO/dependency-check/pull/54) |
| 53 | 0000064-dart-registry-checks | Dart registry checks | pub.dev packages get the registry, release, and reputation checks | shipped | [#55](https://github.com/RAVINTIO/dependency-check/pull/55) |
| 54 | 0000066-hex-registry-checks | Hex registry checks | Hex packages get the registry, release, and reputation checks | shipped | [#56](https://github.com/RAVINTIO/dependency-check/pull/56) |
| 55 | 0000067-sbt-resolver | sbt resolver | Repos with `build.sbt` and no lock plugin get a resolved Maven tree, as `--maven` does for `pom.xml` | shipped | [#57](https://github.com/RAVINTIO/dependency-check/pull/57) |
| 56 | 0000071-resolved-tree-hashes | Resolved tree hashes | Packages from `--maven` and `--sbt` trees get SHA-1 hashes from Maven Central checksum files | shipped | [#59](https://github.com/RAVINTIO/dependency-check/pull/59) |
| 57 | 0000072-private-registry-hosts | Private registry hosts | Dart and Elixir packages from a private registry skip the public registry lookups | shipped | [#60](https://github.com/RAVINTIO/dependency-check/pull/60) |
| 58 | 0000073-actions-registry-checks | Actions registry checks | GitHub Actions get licence and maintenance findings from the repo of each action | shipped | [#61](https://github.com/RAVINTIO/dependency-check/pull/61) |
| 59 | 0000074-cran-registry-checks | CRAN and Bioconductor checks | R packages get licence and maintenance findings where a public source holds the data | shipped | [#62](https://github.com/RAVINTIO/dependency-check/pull/62) |
| 60 | 0000075-hackage-registry-checks | Hackage checks | Haskell packages get licence and maintenance findings from Hackage | shipped | [#63](https://github.com/RAVINTIO/dependency-check/pull/63) |
| 61 | 0000076-crates-gems-reputation | Rust and Ruby reputation | crates.io and RubyGems packages get download and identity checks | shipped | [#64](https://github.com/RAVINTIO/dependency-check/pull/64) |
| 62 | 0000077-packagist-nuget-reputation | PHP and .NET reputation | Packagist and NuGet packages get download and identity checks | shipped | [#65](https://github.com/RAVINTIO/dependency-check/pull/65) |
| 63 | 0000078-pub-hex-reputation | Dart and Elixir reputation | pub.dev and hex.pm packages get download and identity checks | shipped | [#66](https://github.com/RAVINTIO/dependency-check/pull/66) |
| 64 | 0000079-depsdev-reputation | PyPI, Go, Java, and Swift reputation | The remaining ecosystems get dependent counts from deps.dev where no registry gives downloads | shipped | [#67](https://github.com/RAVINTIO/dependency-check/pull/67) |
| 65 | 0000080-maven-central-checksums | Maven Central checksums | Packages from `--maven` and `--sbt` trees confirm their jar hash against the Maven Central `.sha1` file | shipped | [#69](https://github.com/RAVINTIO/dependency-check/pull/69) |
| 66 | 0000081-go-swift-reputation | Go and Swift reputation | Go modules and Swift packages get a reputation check from the Go module proxy and GitHub | shipped | [#70](https://github.com/RAVINTIO/dependency-check/pull/70) |
| 67 | 0000082-weekly-download-sources | Weekly download sources | PyPI and NuGet packages get weekly downloads from pypistats.org and the NuGet search service. RubyGems and pub close with a reason if no source serves the data | shipped | [#71](https://github.com/RAVINTIO/dependency-check/pull/71) |
| 68 | 0000083-cran-direct | CRAN direct | CRAN packages read DESCRIPTION files from cran.r-project.org, with the r-hub mirrors as a fallback | shipped | [#72](https://github.com/RAVINTIO/dependency-check/pull/72) |
| 69 | 0000084-sarif-output | SARIF output | Scans emit SARIF 2.1.0 that GitHub code scanning accepts | shipped | [#75](https://github.com/RAVINTIO/dependency-check/pull/75) |
| 70 | 0000085-vex-output | CycloneDX VEX output | Scans emit a CycloneDX VEX document with a state for each vulnerability | shipped | [#76](https://github.com/RAVINTIO/dependency-check/pull/76) |
| 71 | 0000086-registry-cache | Registry read cache | Registry reads cache on disk with a TTL, so a repeat scan makes fewer network reads | shipped | [#77](https://github.com/RAVINTIO/dependency-check/pull/77) |
| 72 | 0000087-parallel-registry-reads | Parallel registry reads | Registry reads run in parallel with per-host limits | shipped | [#78](https://github.com/RAVINTIO/dependency-check/pull/78) |
| 73 | 0000088-live-fixture-verification | Live fixture verification | Live Go and Swift reputation reads run once and become recorded fixture tests | shipped | [#79](https://github.com/RAVINTIO/dependency-check/pull/79) |
| 74 | 0000089-malicious-corpus-audit | Malicious corpus audit | Every check runs against a corpus of known-malicious packages, and each miss goes to the backlog | shipped | [#80](https://github.com/RAVINTIO/dependency-check/pull/80) |
| 75 | 0000092-pypi-registry-identity | PyPI registry identity | A removed or young PyPI version gets a registry identity finding | shipped | [#83](https://github.com/RAVINTIO/dependency-check/pull/83) |
| 76 | 0000093-young-npm-malware-block | Young npm malware block | A young single-maintainer npm package with a young version gets a block, measured for false positives | shipped | [#84](https://github.com/RAVINTIO/dependency-check/pull/84) |
| 77 | 0000094-swift-live-fixtures | Swift live fixtures | Live Swift reputation reads from a reachable source become recorded fixture tests | shipped | [#85](https://github.com/RAVINTIO/dependency-check/pull/85) |
| 78 | 0000096-security-hardening | Security hardening | Fix the audit findings: sbt classpath ReDoS, symlink escape, null-prototype maps, URL encoding, redirect policy, log redaction, and the cache buffer cap | shipped | [#87](https://github.com/RAVINTIO/dependency-check/pull/87) |
| 79 | 0000097-mutation-testing | Mutation testing | A zero-dependency mutation runner shows which tests catch real faults, and the agent kills the surviving mutants in core checks | shipped | [#88](https://github.com/RAVINTIO/dependency-check/pull/88) |
| 80 | 0000098-coverage-gap-tests | Coverage gap tests | Parallel batches lift branch coverage in the weakest modules, each checked by the mutation runner | shipped | [#89](https://github.com/RAVINTIO/dependency-check/pull/89) |
| 81 | 0000099-shared-http-client | Shared HTTP client | One shared GET and promise cache replace nine copies in the registry clients | shipped | [#90](https://github.com/RAVINTIO/dependency-check/pull/90) |
| 82 | 0000100-module-split | Module split | Split registry-data and scan into single-purpose modules behind re-exports | shipped | [#91](https://github.com/RAVINTIO/dependency-check/pull/91) |
| 83 | 0000101-ci-hardening | CI hardening | Dependabot, CODEOWNERS, a pinned Node in pack tests, and env-passed workflow inputs | shipped | [#92](https://github.com/RAVINTIO/dependency-check/pull/92) |
| 84 | 0000103-mutator-breadth | Mutator breadth | The runner gains the Stryker mutator families: strings, arrays, objects, methods, optional chaining, blocks, regex, update, assignment, unary, and conditions | shipped | [#96](https://github.com/RAVINTIO/dependency-check/pull/96) |
| 85 | 0000104-coverage-test-selection | Coverage test selection | Per-test-file coverage picks the tests for each mutant, marks uncovered mutants, and an incremental cache skips unchanged work | shipped | [#97](https://github.com/RAVINTIO/dependency-check/pull/97) |
| 86 | 0000105-mutation-reports-config | Mutation reports and config | A config file, many modules per run, schema JSON and HTML reports, score thresholds, and disable comments | shipped | [#98](https://github.com/RAVINTIO/dependency-check/pull/98) |
| 87 | 0000106-strict-jsdoc-types | Strict JSDoc types | A `jsconfig.json` sets strict `checkJs`, a pinned `tsc` runs through `npx` in CI, and the code passes it | shipped | [#99](https://github.com/RAVINTIO/dependency-check/pull/99) |
| 88 | 0000108-registry-client-mutation | Registry client mutation scores | Re-score pypi-info, cran-info, rubygems, depsdev-versions, and known-vulnerability with every mutator and kill the survivors (backlog 0000102 and 0000110) | shipped | [#100](https://github.com/RAVINTIO/dependency-check/pull/100) |
| 89 | 0000109-young-npm-no-install-script | Young npm malware without install scripts | Close backlog 0000095: flag young npm malware that ships no install script | shipped | [#101](https://github.com/RAVINTIO/dependency-check/pull/101) |
| 90 | 0000107-action-bumps-codeowners | Action bumps and CODEOWNERS | Apply the checkout v7.0.1 and setup-node v7.2.0 bumps from PRs #93 and #94, close both, and add CODEOWNERS | shipped | [#102](https://github.com/RAVINTIO/dependency-check/pull/102) |
| 91 | 0000112-shared-baseline-red-marker | Shared baseline RED marker | `build-log-check` accepts one RED marker for parallel subagent units that share a baseline run (backlog 0000111) | shipped | [#104](https://github.com/RAVINTIO/dependency-check/pull/104) |
| 92 | 0000113-redirect-sibling-check | Redirect sibling check | Run the young redirect rule against the sibling packages of `stonebrook-amber` and record the result | shipped | [#105](https://github.com/RAVINTIO/dependency-check/pull/105) |
| 93 | 0000115-redirect-version-gate | Wider redirect gate | Block the redirect signal for packages under 30 days with 1 maintainer, whatever the version age (backlog 0000114) | shipped | [#107](https://github.com/RAVINTIO/dependency-check/pull/107) |
| 94 | 0000117-redirect-literal-url | Literal redirect URL | `redirectsPage` needs the outside URL at the navigation call, then weigh `exports` for the entry file (backlog 0000116) | shipped | [#109](https://github.com/RAVINTIO/dependency-check/pull/109) |
| 95 | 0000118-malware-benchmark | Malware benchmark | Labelled corpus and per-rule precision and recall in CI | shipped | [#111](https://github.com/RAVINTIO/dependency-check/pull/111) |
| 96 | 0000119-js-analyser-core | Behaviour analyser core | Constant, string join, and decode folding over JavaScript, with no code run | shipped | [#111](https://github.com/RAVINTIO/dependency-check/pull/111) |
| 97 | 0000120-runtime-redirect | Run-time redirect | The redirect rule uses the analyser for built URLs | shipped | [#111](https://github.com/RAVINTIO/dependency-check/pull/111) |
| 98 | 0000121-obfuscated-install | Obfuscated install scripts | Decode install script payloads and block malicious ones | shipped | [#112](https://github.com/RAVINTIO/dependency-check/pull/112) |
| 99 | 0000122-exfiltration | Exfiltration | Flag environment or command output sent to the network | shipped | [#112](https://github.com/RAVINTIO/dependency-check/pull/112) |
| 100 | 0000123-pypi-content | PyPI content signals | Young PyPI packages: `setup.py` and `.pth` signals | shipped | [#113](https://github.com/RAVINTIO/dependency-check/pull/113) |
| 101 | 0000124-rubygems-content | RubyGems content signals | Young gems: `extconf.rb` and install hook signals | shipped | [#113](https://github.com/RAVINTIO/dependency-check/pull/113) |
| 102 | 0000125-campaign-fingerprints | Campaign detection | Block a package that shares a known campaign fingerprint | shipped | [#114](https://github.com/RAVINTIO/dependency-check/pull/114) |
| 103 | 0000126-malware-remeasure | Malware re-measure | Rerun the benchmark and the live studies over every rule | shipped | [#114](https://github.com/RAVINTIO/dependency-check/pull/114) |
| 104 | 0000128-supervise-commit-check | Supervise commit check | Check 10 of `build-log-check.mjs` skips `Supervise:` commits (ADR-0111) | shipped | [#114](https://github.com/RAVINTIO/dependency-check/pull/114) |

## Change log

- 2026-12-21T04:41:15Z: rows 0000107 to 0000109 added at orders 88 to 90 (the human chose the Dependabot route, CODEOWNERS, and both backlog entries, ADR-0096).
- 2026-12-21T04:03:50Z: row 0000106 added at order 87 (the human approved strict JSDoc type checking through npx, ADR-0096).
- 2026-12-21T04:00:17Z: rows 0000103 to 0000105 added at orders 84 to 86 (the human asked for Stryker-level flexibility, ADR-0096).

One line per change to the table after the first commit: `{ISO-8601 time}: {change} ({reason})`.

- 2026-12-12T02:22:31Z: roadmap written from the north star.
- 2026-12-12T02:23:03Z: 0000001-scan-skeleton set to active (first planned row).
- 2026-12-12T02:43:02Z: 0000001-scan-skeleton set to shipped (PR 1 squashed into main).
- 2026-12-12T02:51:44Z: 0000002-known-vulnerabilities set to active (first planned row).
- 2026-12-12T03:10:53Z: 0000002-known-vulnerabilities set to shipped (PR 2 squashed into main).
- 2026-12-12T08:47:49Z: 0000003-exploit-priority set to active (first planned row).
- 2026-12-12T09:29:03Z: 0000003-exploit-priority set to shipped (PR 3 squashed into main).
- 2026-12-12T09:29:27Z: bug hunt rows 0000024 to 0000028 added at orders 4 to 8 (the human set a new priority).
- 2026-12-12T09:29:27Z: rows 0000004 to 0000012 moved to orders 9 to 17 (they run after the bug hunt).
- 2026-12-12T09:29:53Z: 0000024-bug-hunt-round-1 set to active (first planned row).
- 2026-12-12T09:49:08Z: 0000024-bug-hunt-round-1 set to shipped (PR 4 squashed into main).
- 2026-12-12T09:49:31Z: 0000025-bug-hunt-round-2 set to active (first planned row).
- 2026-12-12T10:10:10Z: 0000025-bug-hunt-round-2 set to shipped (PR 5 squashed into main).
- 2026-12-12T10:10:21Z: 0000026-bug-hunt-round-3 set to active (first planned row).
- 2026-12-12T10:26:36Z: 0000026-bug-hunt-round-3 set to shipped (PR 6 squashed into main).
- 2026-12-12T10:26:45Z: 0000027-bug-hunt-round-4 set to active (first planned row).
- 2026-12-12T10:41:12Z: 0000027-bug-hunt-round-4 set to shipped (PR 7 squashed into main).
- 2026-12-12T10:41:21Z: 0000028-bug-hunt-round-5 set to active (first planned row).
- 2026-12-12T14:36:58Z: 0000028-bug-hunt-round-5 set to shipped (PR 8 squashed into main).
- 2026-12-12T14:37:14Z: 0000004-registry-identity set to active (first planned row).
- 2026-12-12T14:53:45Z: 0000004-registry-identity set to shipped (PR 9 squashed into main).
- 2026-12-12T14:53:51Z: 0000005-name-traps set to active (first planned row).
- 2026-12-12T15:10:00Z: 0000005-name-traps set to shipped (PR 10 squashed into main).
- 2026-12-12T15:10:09Z: 0000006-build-provenance set to active (first planned row).
- 2026-12-12T15:11:11Z: 0000006-build-provenance narrowed to provenance, and 0000033-source-diff added at order 12 (the row passed the 8-point medium release budget).
- 2026-12-12T15:28:57Z: 0000006-build-provenance set to shipped (PR 11 squashed into main).
- 2026-12-12T15:29:05Z: 0000033-source-diff set to active (first planned row).
- 2026-12-13T01:42:10Z: 0000033-source-diff set to shipped (PR 12 squashed into main).
- 2026-12-13T02:31:29Z: 0000007-maintenance-health set to active (first planned row).
- 2026-12-13T02:46:33Z: 0000007-maintenance-health set to shipped (PR 13 squashed into main).
- 2026-12-13T02:46:42Z: 0000008-release-behaviour set to active (first planned row).
- 2026-12-13T02:58:27Z: 0000008-release-behaviour set to shipped (PR 14 squashed into main).
- 2026-12-13T02:58:36Z: 0000009-capability-diff set to active (first planned row).
- 2026-12-13T03:15:16Z: 0000009-capability-diff set to shipped (PR 15 squashed into main).
- 2026-12-13T03:15:24Z: 0000010-reputation set to active (first planned row).
- 2026-12-13T03:34:48Z: 0000010-reputation set to shipped (PR 16 squashed into main).
- 2026-12-13T03:34:55Z: 0000011-licence-sbom set to active (first planned row).
- 2026-12-13T03:55:22Z: 0000011-licence-sbom set to shipped (PR 17 squashed into main).
- 2026-12-13T03:55:33Z: 0000012-policy-reachability set to active (first planned row).
- 2026-12-13T12:30:03Z: 0000012-policy-reachability set to shipped (PR 18 squashed into main).
- 2026-12-13T13:47:23Z: rows 0000034 to 0000051 added at orders 19 to 36 (the human extended the north star to every major ecosystem, ADR-0025).
- 2026-12-13T13:47:49Z: 0000034-ecosystem-adapters set to active (first planned row).
- 2026-12-13T14:13:16Z: 0000034-ecosystem-adapters set to shipped (PR 20 squashed into main).
- 2026-12-13T14:13:29Z: 0000035-npm-lockfile-forms set to active (first planned row).
- 2026-12-13T14:15:19Z: 0000035 split. It keeps npm 6, shrinkwrap, and classic yarn. Row 0000052 takes pnpm and Yarn Berry, which need a YAML reader (ADR-0027).
- 2026-12-13T14:38:42Z: 0000035-npm-lockfile-forms set to shipped (PR 21 squashed into main).
- 2026-12-13T14:38:53Z: 0000052-pnpm-yarn-berry set to active (first planned row).
- 2026-12-13T23:04:49Z: Row 0000054-pnpm-11-lockfile added after 0000052. The pnpm repo lockfile uses version 13.0, which 0000052 reports unread. Backlog 0000054.
- 2026-12-13T23:07:51Z: 0000052-pnpm-yarn-berry set to shipped (PR 22 squashed into main).
- 2026-12-13T23:08:02Z: 0000054-pnpm-11-lockfile set to active (first planned row).
- 2026-12-13T23:14:03Z: 0000054-pnpm-11-lockfile set to shipped (PR 23 squashed into main).
- 2026-12-13T23:14:12Z: 0000036-python set to active (first planned row).
- 2026-12-13T23:29:45Z: 0000036-python set to shipped (PR 24 squashed into main).
- 2026-12-13T23:29:58Z: 0000037-go set to active (first planned row).
- 2026-12-13T23:36:58Z: 0000037-go set to shipped (PR 25 squashed into main).
- 2026-12-13T23:37:12Z: 0000038-rust set to active (first planned row).
- 2026-12-13T23:43:38Z: 0000038-rust set to shipped (PR 26 squashed into main).
- 2026-12-13T23:43:48Z: 0000039-ruby set to active (first planned row).
- 2026-12-13T23:50:33Z: 0000039-ruby set to shipped (PR 27 squashed into main).
- 2026-12-13T23:50:37Z: 0000040-php set to active (first planned row).
- 2026-12-13T23:58:10Z: 0000040-php set to shipped (PR 28 squashed into main).
- 2026-12-13T23:58:17Z: 0000041-dotnet set to active (first planned row).
- 2026-12-14T00:04:08Z: 0000041-dotnet set to shipped (PR 29 squashed into main).
- 2026-12-14T00:04:16Z: 0000042-java-gradle set to active (first planned row).
- 2026-12-14T00:10:08Z: 0000042-java-gradle set to shipped (PR 30 squashed into main).
- 2026-12-14T00:10:17Z: 0000043-java-maven set to active (first planned row).
- 2026-12-14T00:18:14Z: 0000043-java-maven set to shipped (PR 31 squashed into main).
- 2026-12-14T00:18:22Z: 0000044-swift set to active (first planned row).
- 2026-12-14T00:24:46Z: 0000044-swift set to shipped (PR 32 squashed into main).
- 2026-12-14T00:24:50Z: 0000045-dart set to active (first planned row).
- 2026-12-14T06:03:24Z: 0000045-dart set to shipped (PR 33 squashed into main).
- 2026-12-14T06:03:30Z: 0000046-github-actions set to active (first planned row).
- 2026-12-14T06:10:36Z: 0000046-github-actions set to shipped (PR 34 squashed into main).
- 2026-12-14T06:10:41Z: 0000047-elixir set to active (first planned row).
- 2026-12-14T06:15:57Z: 0000047-elixir set to shipped (PR 35 squashed into main).
- 2026-12-14T06:16:42Z: 0000048-scala set to active (first planned row).
- 2026-12-14T06:21:08Z: 0000048-scala set to shipped (PR 36 squashed into main).
- 2026-12-14T06:21:11Z: 0000049-r set to active (first planned row).
- 2026-12-14T06:26:20Z: 0000049-r set to shipped (PR 37 squashed into main).
- 2026-12-14T06:26:22Z: 0000050-haskell set to active (first planned row).
- 2026-12-14T06:34:07Z: 0000050-haskell set to shipped (PR 38 squashed into main).
- 2026-12-14T06:34:18Z: 0000051-cpp-inventory set to active (first planned row).
- 2026-12-14T06:44:01Z: 0000051-cpp-inventory set to shipped (PR 39 squashed into main).
- 2026-12-15T03:16:31Z: rows 0000067 to 0000066 added at orders 39 to 55 (the human set the goal to clear the backlog, ADR-0046).
- 2026-12-15T03:18:11Z: 0000067-sbt-resolver moved to order 55 (Maven Central rate-limited the sbt launcher download, and the permission mode refused a retry loop).
- 2026-12-15T03:18:16Z: 0000069-stackage-snapshot-read set to active (first planned row).
- 2026-12-15T03:25:04Z: 0000069-stackage-snapshot-read set to shipped (PR 41 squashed into main).
- 2026-12-15T03:25:35Z: 0000053-yarn-workspace-manifests set to active (first planned row).
- 2026-12-15T03:31:54Z: 0000053-yarn-workspace-manifests set to shipped (PR 42 squashed into main).
- 2026-12-15T03:32:27Z: 0000068-bioconductor-packages set to active (first planned row).
- 2026-12-15T03:38:04Z: 0000068-bioconductor-packages set to shipped (PR 43 squashed into main).
- 2026-12-15T03:38:07Z: 0000070-vcpkg-baseline-resolution set to active (first planned row).
- 2026-12-15T03:43:00Z: 0000070-vcpkg-baseline-resolution set to shipped (PR 44 squashed into main).
- 2026-12-15T03:43:06Z: 0000065-action-commit-lookup set to active (first planned row).
- 2026-12-15T03:48:11Z: 0000065-action-commit-lookup set to shipped (PR 45 squashed into main).
- 2026-12-15T03:48:37Z: 0000062-maven-github-mode set to active (first planned row).
- 2026-12-15T03:54:07Z: 0000062-maven-github-mode set to shipped (PR 46 squashed into main).
- 2026-12-15T03:55:23Z: 0000055-pypi-registry-checks set to active (first planned row).
- 2026-12-15T04:03:51Z: 0000055-pypi-registry-checks set to shipped (PR 47 squashed into main).
- 2026-12-15T04:03:56Z: 0000056-go-registry-checks set to active (first planned row).
- 2026-12-15T04:08:45Z: 0000056-go-registry-checks set to shipped (PR 48 squashed into main).
- 2026-12-15T04:08:46Z: 0000057-rust-registry-checks set to active (first planned row).
- 2026-12-15T04:12:38Z: 0000057-rust-registry-checks set to shipped (PR 49 squashed into main).
- 2026-12-15T04:12:40Z: 0000058-ruby-registry-checks set to active (first planned row).
- 2026-12-15T04:17:30Z: 0000058-ruby-registry-checks set to shipped (PR 50 squashed into main).
- 2026-12-15T04:17:32Z: 0000059-php-registry-checks set to active (first planned row).
- 2026-12-15T04:22:06Z: 0000059-php-registry-checks set to shipped (PR 51 squashed into main).
- 2026-12-15T04:22:11Z: 0000060-dotnet-registry-checks set to active (first planned row).
- 2026-12-15T04:25:18Z: 0000060-dotnet-registry-checks set to shipped (PR 52 squashed into main).
- 2026-12-15T04:25:39Z: 0000061-java-registry-checks set to active (first planned row).
- 2026-12-15T04:32:12Z: 0000061-java-registry-checks set to shipped (PR 53 squashed into main).
- 2026-12-15T04:32:26Z: 0000063-swift-registry-checks set to active (first planned row).
- 2026-12-15T04:37:48Z: 0000063-swift-registry-checks set to shipped (PR 54 squashed into main).
- 2026-12-15T04:37:55Z: 0000064-dart-registry-checks set to active (first planned row).
- 2026-12-15T04:42:24Z: 0000064-dart-registry-checks set to shipped (PR 55 squashed into main).
- 2026-12-15T04:42:26Z: 0000066-hex-registry-checks set to active (first planned row).
- 2026-12-15T04:46:30Z: 0000066-hex-registry-checks set to shipped (PR 56 squashed into main).
- 2026-12-15T04:48:33Z: 0000067-sbt-resolver set to active (first planned row).
- 2026-12-15T04:54:13Z: 0000067-sbt-resolver set to shipped (PR 57 squashed into main).
- 2026-12-15T22:52:44Z: rows 0000071 to 0000079 added at orders 56 to 64 (the human set the gap-closing goal, ADR-0064).
- 2026-12-15T22:52:54Z: 0000071-resolved-tree-hashes set to active (first planned row).
- 2026-12-15T22:58:55Z: 0000071-resolved-tree-hashes set to shipped (PR 59 squashed into main).
- 2026-12-15T22:59:20Z: 0000072-private-registry-hosts set to active (first planned row).
- 2026-12-15T23:05:16Z: 0000072-private-registry-hosts set to shipped (PR 60 squashed into main).
- 2026-12-15T23:05:36Z: 0000073-actions-registry-checks set to active (first planned row).
- 2026-12-15T23:10:02Z: 0000073-actions-registry-checks set to shipped (PR 61 squashed into main).
- 2026-12-15T23:10:19Z: 0000074-cran-registry-checks set to active (first planned row).
- 2026-12-15T23:16:25Z: 0000074-cran-registry-checks set to shipped (PR 62 squashed into main).
- 2026-12-15T23:16:42Z: 0000075-hackage-registry-checks set to active (first planned row).
- 2026-12-15T23:20:37Z: 0000075-hackage-registry-checks set to shipped (PR 63 squashed into main).
- 2026-12-15T23:21:49Z: 0000076-crates-gems-reputation set to active (first planned row).
- 2026-12-15T23:26:34Z: 0000076-crates-gems-reputation set to shipped (PR 64 squashed into main).
- 2026-12-15T23:27:22Z: 0000077-packagist-nuget-reputation set to active (first planned row).
- 2026-12-15T23:32:08Z: 0000077-packagist-nuget-reputation set to shipped (PR 65 squashed into main).
- 2026-12-15T23:32:12Z: 0000078-pub-hex-reputation set to active (first planned row).
- 2026-12-15T23:36:46Z: 0000078-pub-hex-reputation set to shipped (PR 66 squashed into main).
- 2026-12-15T23:36:46Z: 0000079-depsdev-reputation set to active (first planned row).
- 2026-12-15T23:41:15Z: 0000079-depsdev-reputation set to shipped (PR 67 squashed into main).
- 2026-12-16T21:06:06Z: rows 0000080 to 0000083 added at orders 65 to 68 (the human set the reason-gap goal, ADR-0074).
- 2026-12-16T21:06:18Z: 0000080-maven-central-checksums set to active (first planned row).
- 2026-12-16T21:16:53Z: 0000080-maven-central-checksums set to shipped (PR 69 squashed into main).
- 2026-12-16T21:17:02Z: 0000081-go-swift-reputation set to active (first planned row).
- 2026-12-16T21:23:32Z: 0000081-go-swift-reputation set to shipped (PR 70 squashed into main).
- 2026-12-17T01:44:42Z: 0000082-weekly-download-sources set to active (first planned row).
- 2026-12-17T01:50:20Z: 0000082-weekly-download-sources set to shipped (PR 71 squashed into main).
- 2026-12-17T01:50:29Z: 0000083-cran-direct set to active (first planned row).
- 2026-12-17T01:56:44Z: 0000083-cran-direct set to shipped (PR 72 squashed into main).
- 2026-12-18T02:19:44Z: rows 0000084 to 0000089 added at orders 69 to 74 (the human set the hardening goal, ADR-0079).
- 2026-12-18T02:19:50Z: 0000084-sarif-output set to active (first planned row).
- 2026-12-18T02:26:12Z: 0000084-sarif-output set to shipped (PR 75 squashed into main).
- 2026-12-18T02:26:24Z: 0000085-vex-output set to active (first planned row).
- 2026-12-18T02:31:50Z: 0000085-vex-output set to shipped (PR 76 squashed into main).
- 2026-12-18T02:32:00Z: 0000086-registry-cache set to active (first planned row).
- 2026-12-18T02:37:09Z: 0000086-registry-cache set to shipped (PR 77 squashed into main).
- 2026-12-18T02:37:22Z: 0000087-parallel-registry-reads set to active (first planned row).
- 2026-12-18T02:43:29Z: 0000087-parallel-registry-reads set to shipped (PR 78 squashed into main).
- 2026-12-18T02:43:48Z: 0000088-live-fixture-verification set to active (first planned row).
- 2026-12-18T02:48:02Z: 0000088-live-fixture-verification set to shipped (PR 79 squashed into main).
- 2026-12-18T02:48:29Z: 0000089-malicious-corpus-audit set to active (first planned row).
- 2026-12-18T02:56:09Z: 0000089-malicious-corpus-audit set to shipped (PR 80 squashed into main).
- 2026-12-19T11:42:21Z: rows 0000092 to 0000094 added at orders 75 to 77 (the human set the malware-detection goal, ADR-0086).
- 2026-12-19T11:46:01Z: 0000092-pypi-registry-identity set to active (first planned row).
- 2026-12-19T11:57:53Z: 0000092-pypi-registry-identity set to shipped (PR 83 squashed into main).
- 2026-12-19T11:58:02Z: 0000093-young-npm-malware-block set to active (first planned row).
- 2026-12-19T12:26:20Z: 0000093-young-npm-malware-block set to shipped (PR 84 squashed into main).
- 2026-12-19T12:27:18Z: 0000094-swift-live-fixtures set to active (first planned row).
- 2026-12-19T12:34:53Z: 0000094-swift-live-fixtures set to shipped (PR 85 squashed into main).
- 2026-12-20T19:02:00Z: rows 0000096 to 0000101 added at orders 78 to 83 (the human set the code improvement goal and asked for mutation testing, ADR-0090).
- 2026-12-20T19:01:53Z: 0000096-security-hardening set to active (first planned row).
- 2026-12-20T19:16:25Z: 0000096-security-hardening set to shipped (PR 87 squashed into main).
- 2026-12-20T19:16:35Z: 0000097-mutation-testing set to active (first planned row).
- 2026-12-20T19:36:36Z: 0000097-mutation-testing set to shipped (PR 88 squashed into main).
- 2026-12-20T19:36:47Z: 0000098-coverage-gap-tests set to active (first planned row).
- 2026-12-20T19:51:37Z: 0000098-coverage-gap-tests set to shipped (PR 89 squashed into main).
- 2026-12-20T19:51:47Z: 0000099-shared-http-client set to active (first planned row).
- 2026-12-20T20:06:30Z: 0000099-shared-http-client set to shipped (PR 90 squashed into main).
- 2026-12-20T20:06:41Z: 0000100-module-split set to active (first planned row).
- 2026-12-20T20:12:01Z: 0000100-module-split set to shipped (PR 91 squashed into main).
- 2026-12-20T20:12:14Z: 0000101-ci-hardening set to active (first planned row).
- 2026-12-20T20:17:18Z: 0000101-ci-hardening set to shipped (PR 92 squashed into main).
- 2026-12-21T04:00:29Z: 0000103-mutator-breadth set to active (first planned row).
- 2026-12-21T05:14:14Z: 0000103-mutator-breadth set to shipped (PR 96 squashed into main).
- 2026-12-21T05:14:32Z: 0000104-coverage-test-selection set to active (first planned row).
- 2026-12-21T05:26:54Z: 0000104-coverage-test-selection set to shipped (PR 97 squashed into main).
- 2026-12-21T05:27:12Z: 0000105-mutation-reports-config set to active (first planned row).
- 2026-12-21T05:38:36Z: 0000105-mutation-reports-config set to shipped (PR 98 squashed into main).
- 2026-12-21T05:38:43Z: 0000106-strict-jsdoc-types set to active (first planned row).
- 2026-12-21T05:48:51Z: 0000106-strict-jsdoc-types set to shipped (PR 99 squashed into main).
- 2026-12-21T05:49:04Z: row 0000107 moved to order 90, after 0000108 and 0000109 (its CODEOWNERS handles wait on the human).
- 2026-12-21T05:49:05Z: 0000108-registry-client-mutation set to active (first planned row).
- 2026-12-21T08:18:56Z: 0000108-registry-client-mutation set to shipped (PR 100 squashed into main).
- 2026-12-21T08:19:01Z: 0000109-young-npm-no-install-script set to active (first planned row).
- 2026-12-21T09:32:59Z: 0000109-young-npm-no-install-script set to shipped (PR 101 squashed into main).
- 2026-12-21T09:33:04Z: 0000107-action-bumps-codeowners set to active (first planned row).
- 2026-12-21T09:37:17Z: 0000107-action-bumps-codeowners set to shipped (PR 102 squashed into main).
- 2026-12-21T09:40:07Z: the report PR #103 failed the attribution check because its body held a session link. The agent removed the link.
- 2026-12-25T02:13:47Z: rows 0000112 and 0000113 added at orders 91 and 92 (the human asked to close 0000111 and check the stonebrook-amber siblings).
- 2026-12-25T02:14:02Z: 0000112-shared-baseline-red-marker set to active (first planned row).
- 2026-12-25T02:19:33Z: 0000112-shared-baseline-red-marker set to shipped (PR 104 squashed into main).
- 2026-12-25T02:19:39Z: 0000113-redirect-sibling-check set to active (first planned row).
- 2026-12-25T02:23:33Z: 0000113-redirect-sibling-check set to shipped (PR 105 squashed into main).
- 2026-12-25T09:00:55Z: row 0000115 added at order 93 (the human chose backlog 0000114 as the next goal).
- 2026-12-25T09:01:05Z: 0000115-redirect-version-gate set to active (first planned row).
- 2026-12-25T10:13:23Z: 0000115-redirect-version-gate set to shipped (PR 107 squashed into main).
- 2026-12-27T21:05:13Z: row 0000117 added at order 94 (the human chose backlog 0000116 as the next goal).
- 2026-12-27T21:05:17Z: 0000117-redirect-literal-url set to active (first planned row).
- 2026-12-27T21:32:33Z: 0000117-redirect-literal-url set to shipped (PR 109 squashed into main).
- 2026-12-31T06:38:27Z: rows 0000118 to 0000126 added at orders 95 to 103 (the human chose all four malware options, at fast speed). Rows ship in 4 batched pull requests (ADR-0103).
- 2026-12-31T06:38:49Z: 0000118-malware-benchmark set to active (first planned row).
- 2026-12-31T06:44:06Z: 0000118-malware-benchmark set to batched (archived, waits for the batch 1 PR).
- 2026-12-31T06:44:22Z: 0000119-js-analyser-core set to active (first planned row).
- 2026-12-31T07:03:20Z: 0000119-js-analyser-core set to batched (archived, waits for the batch 1 PR).
- 2026-12-31T07:03:21Z: 0000120-runtime-redirect set to active (first planned row).
- 2026-12-31T07:09:51Z: 0000118-malware-benchmark set to shipped (PR 111 squashed into main).
- 2026-12-31T07:09:52Z: 0000119-js-analyser-core set to shipped (PR 111 squashed into main).
- 2026-12-31T07:09:53Z: 0000120-runtime-redirect set to shipped (PR 111 squashed into main).
- 2026-12-31T07:15:25Z: 0000121-obfuscated-install set to active (first planned row).
- 2026-12-31T07:26:53Z: 0000121-obfuscated-install set to batched (archived, waits for the batch 2 PR).
- 2026-12-31T07:26:59Z: 0000122-exfiltration set to active (first planned row).
- 2026-12-31T07:34:01Z: 0000121-obfuscated-install set to shipped (PR 112 squashed into main).
- 2026-12-31T07:34:02Z: 0000122-exfiltration set to shipped (PR 112 squashed into main).
- 2026-12-31T07:34:14Z: 0000123-pypi-content set to active (first planned row).
- 2026-12-31T07:42:06Z: 0000123-pypi-content set to batched (archived, waits for the batch 3 PR).
- 2026-12-31T07:42:18Z: 0000124-rubygems-content set to active (first planned row).
- 2026-12-31T07:49:00Z: 0000123-pypi-content set to shipped (PR 113 squashed into main).
- 2026-12-31T07:49:01Z: 0000124-rubygems-content set to shipped (PR 113 squashed into main).
- 2026-12-31T07:50:57Z: 0000125-campaign-fingerprints set to active (first planned row).
- 2026-12-31T08:00:33Z: 0000125-campaign-fingerprints set to batched (batch 4 holds it with 0000126 and the north-star report, ADR-0103).
- 2026-12-31T11:14:47Z: 0000126-malware-remeasure set to active (first planned row).
- 2026-12-31T12:10:54Z: row 0000128-supervise-commit-check added at order 104 as batched (the human chose a check fix over a commit date change, ADR-0111).
- 2026-12-31T12:12:12Z: 0000126-malware-remeasure set to batched (archived, ships in the batch 4 PR with 0000125 and 0000128, ADR-0103).
- 2026-12-31T12:16:00Z: 0000126-malware-remeasure set back to active (post-squash reads the last batch row as active, as in batch 3).
- 2026-12-31T12:16:00Z: 0000126-malware-remeasure set to shipped (PR 114 squashed into main).
- 2026-12-31T12:16:14Z: 0000125-campaign-fingerprints set to shipped (PR 114 squashed into main).
- 2026-12-31T12:16:14Z: 0000128-supervise-commit-check set to shipped (PR 114 squashed into main).
