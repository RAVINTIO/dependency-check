# Decisions Index

> This doc lists each decision record in `docs/adr/`.

## All decision records

| ADR | Title | Status |
|-----|-------|--------|
| [ADR-0001](adr/0001-roadmap-split.md) | Roadmap split for the dependency-check north star | accepted |
| [ADR-0002](adr/0002-node-zero-dependency-stack.md) | Node.js 22 with zero runtime dependencies | accepted |
| [ADR-0003](adr/0003-scanner-owns-scan-reports.md) | The scanner owns the scan report files | accepted |
| [ADR-0004](adr/0004-check-plugins-and-decision-rule.md) | Check plug-ins and the decision rule | accepted |
| [ADR-0005](adr/0005-osv-advisories-and-severity-policy.md) | OSV advisories and the severity policy | accepted |
| [ADR-0006](adr/0006-finding-advisory-field.md) | An optional advisory object on findings | accepted |
| [ADR-0007](adr/0007-exploit-weighting-with-epss-and-kev.md) | Exploit weighting with EPSS and the CISA KEV list | accepted |
| [ADR-0008](adr/0008-exploit-fields-on-advisory.md) | Exploit fields on the advisory object | accepted |
| [ADR-0009](adr/0009-bug-hunt-rounds.md) | Five bug-hunt rounds | accepted |
| [ADR-0010](adr/0010-lockfile-and-advisory-input-rules.md) | Lockfile and advisory input rules | accepted |
| [ADR-0011](adr/0011-network-failure-rules.md) | Network failure rules | accepted |
| [ADR-0012](adr/0012-score-and-advisory-rules.md) | Score and advisory rules | accepted |
| [ADR-0013](adr/0013-report-and-cli-rules.md) | Report and CLI rules | accepted |
| [ADR-0014](adr/0014-whole-system-rules.md) | Whole-system rules | accepted |
| [ADR-0015](adr/0015-registry-identity-rules.md) | Registry identity rules | accepted |
| [ADR-0016](adr/0016-name-trap-rules.md) | Name trap rules | accepted |
| [ADR-0017](adr/0017-build-provenance-rules.md) | Build provenance rules | accepted |
| [ADR-0018](adr/0018-source-diff-rules.md) | Source diff rules | accepted |
| [ADR-0019](adr/0019-maintenance-health-rules.md) | Maintenance health rules | accepted |
| [ADR-0020](adr/0020-release-behaviour-rules.md) | Release behaviour rules | accepted |
| [ADR-0021](adr/0021-capability-diff-rules.md) | Capability diff rules | accepted |
| [ADR-0022](adr/0022-reputation-rules.md) | Reputation rules | accepted |
| [ADR-0023](adr/0023-licence-rules-and-sbom.md) | Licence rules and SBOM | accepted |
| [ADR-0024](adr/0024-policy-and-reachability.md) | Policy and reachability | accepted |
| [ADR-0025](adr/0025-ecosystem-roadmap-split.md) | Roadmap split for the ecosystem expansion | accepted |
| [ADR-0026](adr/0026-ecosystem-adapters-and-lockfile-search.md) | Ecosystem adapters and lockfile search | accepted |
| [ADR-0027](adr/0027-npm-lockfile-forms.md) | npm lockfile forms | accepted |
| [ADR-0028](adr/0028-pnpm-and-yarn-berry.md) | pnpm and Yarn 2+ lockfiles | accepted |
| [ADR-0029](adr/0029-pnpm-11-lockfile.md) | pnpm 11 lockfiles | accepted |
| [ADR-0030](adr/0030-python-adapter.md) | Python adapter | accepted |
| [ADR-0031](adr/0031-go-adapter.md) | Go adapter | accepted |
| [ADR-0032](adr/0032-rust-adapter.md) | Rust adapter | accepted |
| [ADR-0033](adr/0033-ruby-adapter.md) | Ruby adapter | accepted |
| [ADR-0034](adr/0034-php-adapter.md) | PHP adapter | accepted |
| [ADR-0035](adr/0035-dotnet-adapter.md) | .NET adapter | accepted |
| [ADR-0036](adr/0036-gradle-adapter.md) | Gradle adapter | accepted |
| [ADR-0037](adr/0037-maven-resolver.md) | Maven resolver | accepted |
| [ADR-0038](adr/0038-swift-adapter.md) | Swift adapter | accepted |
| [ADR-0039](adr/0039-pub-adapter.md) | Pub adapter | accepted |
| [ADR-0040](adr/0040-actions-adapter.md) | GitHub Actions adapter | accepted |
| [ADR-0041](adr/0041-hex-adapter.md) | Hex adapter | accepted |
| [ADR-0042](adr/0042-sbt-lockfile.md) | sbt lockfile | accepted |
| [ADR-0043](adr/0043-cran-adapter.md) | CRAN adapter | accepted |
| [ADR-0044](adr/0044-hackage-adapter.md) | Hackage adapter | accepted |
| [ADR-0045](adr/0045-cpp-inventory.md) | C++ inventory | accepted |
| [ADR-0046](adr/0046-backlog-roadmap-split.md) | Backlog roadmap split | accepted |
| [ADR-0047](adr/0047-stackage-snapshot-read.md) | Stackage snapshot read | accepted |
| [ADR-0048](adr/0048-yarn-workspace-members.md) | Yarn workspace members | accepted |
| [ADR-0049](adr/0049-bioconductor-records.md) | Bioconductor records | accepted |
| [ADR-0050](adr/0050-vcpkg-baseline-versions.md) | vcpkg baseline versions | accepted |
| [ADR-0051](adr/0051-action-commit-tags.md) | Action commit tags | accepted |
| [ADR-0052](adr/0052-maven-github-mode.md) | Maven in GitHub mode | accepted |
| [ADR-0053](adr/0053-pypi-registry-checks.md) | PyPI registry checks | accepted |
| [ADR-0054](adr/0054-go-registry-checks.md) | Go registry checks | accepted |
| [ADR-0055](adr/0055-rust-registry-checks.md) | Rust registry checks | accepted |
| [ADR-0056](adr/0056-ruby-registry-checks.md) | Ruby registry checks | accepted |
| [ADR-0057](adr/0057-php-registry-checks.md) | PHP registry checks | accepted |
| [ADR-0058](adr/0058-dotnet-registry-checks.md) | .NET registry checks | accepted |
| [ADR-0059](adr/0059-java-registry-checks.md) | Java registry checks and Gradle hashes | accepted |
| [ADR-0060](adr/0060-swift-registry-checks.md) | Swift registry checks | accepted |
| [ADR-0061](adr/0061-dart-registry-checks.md) | Dart registry checks | accepted |
| [ADR-0062](adr/0062-hex-registry-checks.md) | Elixir registry checks | accepted |
| [ADR-0063](adr/0063-sbt-resolver.md) | sbt resolver | accepted |
| [ADR-0064](adr/0064-gap-goal-roadmap-split.md) | Gap goal roadmap split | accepted |
| [ADR-0065](adr/0065-resolved-tree-hashes.md) | Resolved tree hashes | accepted |
| [ADR-0066](adr/0066-private-registry-hosts.md) | Private registry hosts | accepted |
| [ADR-0067](adr/0067-actions-registry-checks.md) | Actions registry checks | accepted |
| [ADR-0068](adr/0068-cran-registry-checks.md) | CRAN and Bioconductor checks | accepted |
| [ADR-0069](adr/0069-hackage-registry-checks.md) | Hackage checks | accepted |
| [ADR-0070](adr/0070-crates-gems-reputation.md) | Rust and Ruby reputation | accepted |
| [ADR-0071](adr/0071-packagist-nuget-reputation.md) | PHP and .NET reputation | accepted |
| [ADR-0072](adr/0072-pub-hex-reputation.md) | Dart and Elixir reputation | accepted |
| [ADR-0073](adr/0073-depsdev-reputation.md) | PyPI and Maven reputation | accepted |
| [ADR-0074](adr/0074-reason-gap-roadmap-split.md) | Reason-gap roadmap split | accepted |
| [ADR-0075](adr/0075-maven-central-checksums.md) | Maven Central checksums | accepted |
| [ADR-0076](adr/0076-go-swift-reputation.md) | Go and Swift reputation | accepted |
| [ADR-0077](adr/0077-pypi-weekly-downloads.md) | PyPI weekly downloads | accepted |
| [ADR-0078](adr/0078-cran-direct.md) | CRAN direct | accepted |
| [ADR-0079](adr/0079-hardening-goal-roadmap-split.md) | Hardening goal roadmap split | accepted |
| [ADR-0080](adr/0080-sarif-output.md) | SARIF output | accepted |
| [ADR-0081](adr/0081-vex-output.md) | CycloneDX VEX output | accepted |
| [ADR-0082](adr/0082-registry-cache.md) | Registry read cache | accepted |
| [ADR-0083](adr/0083-parallel-registry-reads.md) | Parallel registry reads | accepted |
| [ADR-0084](adr/0084-live-fixture-verification.md) | Live fixture verification | accepted |
| [ADR-0085](adr/0085-malicious-corpus-audit.md) | Malicious corpus audit | accepted |
| [ADR-0086](adr/0086-malware-detection-roadmap-split.md) | Malware detection roadmap split | accepted |
| [ADR-0087](adr/0087-pypi-registry-identity.md) | PyPI registry identity | accepted |
| [ADR-0088](adr/0088-young-npm-malware-block.md) | Young npm malware block | accepted |
| [ADR-0089](adr/0089-swift-depsdev-fallback.md) | Swift deps.dev fallback | accepted |
| [ADR-0090](adr/0090-code-improvement-roadmap.md) | Code improvement roadmap | accepted |
| [ADR-0091](adr/0091-security-hardening.md) | Security hardening from the code audit | accepted |
| [ADR-0092](adr/0092-mutation-testing.md) | Mutation testing with a zero-dependency runner | accepted |
| [ADR-0093](adr/0093-shared-http-client.md) | Shared registry GET and promise cache | accepted |
| [ADR-0094](adr/0094-module-split.md) | Split scan and registry data into focused modules | accepted |
| [ADR-0095](adr/0095-ci-hardening.md) | CI hardening from the code audit, revised for CODEOWNERS and the v7 actions | accepted |
| [ADR-0096](adr/0096-stryker-parity-roadmap.md) | Stryker parity roadmap | accepted |
| [ADR-0097](adr/0097-strict-jsdoc-type-check.md) | Strict JSDoc type check | accepted |
| [ADR-0098](adr/0098-mutation-score-bar.md) | Mutation score bar for registry clients | accepted |
| [ADR-0099](adr/0099-young-npm-redirect-block.md) | Young npm redirect block | accepted |
| [ADR-0100](adr/0100-backlog-close-roadmap.md) | Backlog close and sibling check roadmap | accepted |
| [ADR-0101](adr/0101-redirect-gate-roadmap.md) | Wider redirect gate roadmap | accepted |
| [ADR-0102](adr/0102-literal-redirect-roadmap.md) | Literal redirect URL roadmap | accepted |
| [ADR-0103](adr/0103-behaviour-malware-roadmap.md) | Behaviour-based malware roadmap | accepted |
| [ADR-0104](adr/0104-obfuscated-install-block.md) | Obfuscated install script block | accepted |
| [ADR-0105](adr/0105-exfiltration-rule.md) | Exfiltration rule | accepted |
| [ADR-0106](adr/0106-pypi-content-signals.md) | PyPI content signals | accepted |
| [ADR-0107](adr/0107-rubygems-content-signals.md) | RubyGems content signals | accepted |
| [ADR-0108](adr/0108-campaign-fingerprints.md) | Campaign fingerprints | accepted |
| [ADR-0109](adr/0109-no-clear-stop.md) | No stop for a context clear | accepted |
| [ADR-0110](adr/0110-malware-remeasure.md) | Malware re-measure | accepted |
| [ADR-0111](adr/0111-supervise-commits-out-of-phase.md) | Supervise commits stay out of phase timing | accepted |

## Status key

| Status | Meaning |
|--------|---------|
| proposed | Its run has not shipped |
| accepted | The decision stands |
| superseded | A later ADR replaces it |
