# Check reference

> This doc lists each check that makes network calls, when it fires, and how many points it gives. The [usage guide](usage.md#read-the-report) covers the `integrity-missing` check. The [provenance check reference](provenance-checks.md) covers the provenance checks. The [maintenance check reference](maintenance-checks.md) covers package upkeep. The [release check reference](release-checks.md) covers changes between releases. The [capability check reference](capability-checks.md) covers the capabilities that a release adds to its code. The [reputation check reference](reputation-checks.md) covers downloads, dependents, repo stars, and forks. The [licence check reference](licence-checks.md) covers licences. The [policy check reference](policy-checks.md) covers source imports, unused dependencies, dev-only advisories, and the allowlist. CI checks the JSDoc types of this code with strict `tsc` ([ADR-0097](adr/0097-strict-jsdoc-type-check.md)).

Each check names the ecosystems it serves and skips packages of other ecosystems. The `known-vulnerability` check serves every ecosystem the scanner reads apart from C++. The licence and maintenance checks also serve PyPI, Go, Rust, Ruby, PHP, .NET, Java, Swift, Dart, Elixir, R, Haskell, GitHub Actions, and C++ packages. The registry identity check also serves crates, gems, Composer, NuGet, pub, Hex, Maven, and PyPI packages. [Reputation checks](reputation-checks.md) list their own ecosystems. Every other check in this reference serves npm only ([ADR-0045](adr/0045-cpp-inventory.md), [ADR-0054](adr/0054-go-registry-checks.md)).

## Known vulnerabilities

The `known-vulnerability` check looks up each package version in OSV, under its own ecosystem. A Bioconductor record from `renv.lock` uses the `Bioconductor` ecosystem. Each advisory gives one finding.

| Advisory | Decision | Points |
|----------|----------|--------|
| Malware: a `MAL-` id or CWE-506 | `block` | 100 |
| `CRITICAL` | `block` | 60 |
| `HIGH` | `warn` | 40 |
| `MODERATE` | `warn` | 20 |
| `LOW` | `info` | 5 |
| Any other label | `warn` | 20 |

- In the JSON report, an advisory finding also holds `advisory` with the id, aliases, severity, lowest fixed version, and OSV link.
- If OSV fails or times out, each package version in that repo gets a `warn` finding worth 20 points. Its reason starts with `vulnerability data unavailable`. Run the scan again later. The scan leaves out an advisory that OSV answers with 404. If every advisory of a package version answers 404, that package version gets the warning.
- To see what the other checks catch before an advisory exists, run `node src/scanner/test/fixtures/corpus/record-corpus.mjs` and then `audit.mjs` in the same folder. The audit scans recent OSV malware records live and fetches no package code ([ADR-0085](adr/0085-malicious-corpus-audit.md)).

## Exploit weight

The `known-vulnerability` check also weighs each advisory by how likely an attacker is to use it.

- If CISA lists a CVE of the advisory in KEV, the finding gets `block` with at least 80 points. Its reason says `Listed in CISA KEV.`.
- An EPSS score of 0.5 or more adds 30 points. A score of 0.1 or more adds 15. The reason shows the score, such as `EPSS 0.62.`.
- Malware findings stay at `block` with 100 points.
- An advisory `warn` on a dev-only package carries half its points. The [policy check reference](policy-checks.md) explains why.
- If the fix needs a higher major version, or a higher minor version under `0.x`, the reason says `a breaking upgrade`.
- The JSON `advisory` also holds `cves`, `epss`, `kev`, and `breakingFix`.
- If EPSS or KEV fails, the other feed still applies. After an EPSS failure, findings keep any EPSS score fetched earlier in the run. Each affected package version gets an `info` finding that starts with `exploit data unavailable`. The scanner never retries a failed feed during a run.

## Registry identity

The `registry-identity` check compares each package version with the npm registry. It fetches each name once per run, at most 8 at once. Across all checks, the scan keeps at most 8 requests in flight per host, and scores up to 8 packages at once (ADR-0083).

| Case | Decision | Points |
|------|----------|--------|
| The registry does not know an unscoped package | `block` | 80 |
| Two lockfile copies of the version differ in hash or URL | `block` | 100 |
| The registry lists no such version | `block` | 80 |
| The lockfile hash differs from the registry hash | `block` | 100 |
| The `resolved` URL names another package or version | `block` | 80 |
| The `resolved` URL uses plain HTTP | `warn` | 20 |
| The version is under 7 days old | `warn` | 20 |
| The package is under 30 days old | `warn` | 20 |
| Both age cases, 1 maintainer, and an install script ([ADR-0088](adr/0088-young-npm-malware-block.md)) | `block` | 80 |
| Install script hides a [payload](capability-checks.md#hidden-install-payloads) or [sends secrets](capability-checks.md#exfiltration) | `block` | 100 |
| Package under 30 days, any version age, 1 maintainer, no install script, entry file sends the browser to an outside URL ([ADR-0099](adr/0099-young-npm-redirect-block.md)) | `block` | 80 |
| Package under 30 days, a code file copies a [campaign shape](capability-checks.md#campaign-shapes) | `block` | 100 |

- The check compares hashes only where the lockfile and the registry share an algorithm. The registry must hold every lockfile digest of that algorithm. With no shared algorithm, the package version gets an `info` finding.
- Git, `file:`, `link:`, bundled, and Yarn 2+ packages get an `info` finding and no registry call. So does a package with no `resolved` URL, as most pnpm packages have.
- A scoped package that the registry does not know gets an `info` finding. The registry answers 404 to a private package when the call has no token.
- A package that resolves to any host but `registry.npmjs.org` or `registry.yarnpkg.com` gets an `info` finding and no call from this check. The name traps check can look up that name on the public registry.
- The redirect and campaign cases read the version tarball as bytes and run none of its code. The entry files are `main`, or `index.js` with no `main`, plus up to 4 files of the root export in `exports`. A failed read gives an `info` finding that starts with `tarball read failed`.
- After a network failure, a timeout, a 429, or a 5xx answer, the scanner sends no more registry calls in that run. Packages fetched before the failure keep their findings. Each affected package version gets an `info` finding that starts with `npm registry lookup failed`.

For a PyPI package, the check reads `pypi.org/pypi/{name}/json` once per name per run ([ADR-0087](adr/0087-pypi-registry-identity.md)).

| Case | Decision | Points |
|------|----------|--------|
| PyPI does not know the package | `block` | 80 |
| PyPI lists no such version, or lists it with no files | `block` | 80 |
| The first file of the version is under 7 days old | `warn` | 20 |
| The first file of the package is under 30 days old | `warn` | 20 |
| A young package's `setup.py` or `.pth` runs [install code](capability-checks.md#pypi-content) | `block` | 100 |

- The check reads a package with no `resolved` URL or one on `pypi.org` or `files.pythonhosted.org`. Any other host gets an `info` finding and no call.
- A private package with no `resolved` URL blocks, as PyPI does not know it. With `--no-public-lookup`, each such name gets an `info` finding and no call.
- A failed PyPI read gives an `info` finding that starts with `PyPI lookup failed`.

## Name traps

The `name-traps` check looks for 2 tricks that get an attacker's package installed.

- Typosquatting: the scanner downloads the [npm-high-impact](https://github.com/wooorm/npm-high-impact) list once per run. An unscoped name of 4 or more characters gets a `warn` worth 40 points in 2 cases:
  - It is one edit from one of the top 5,000 names. An edit is an insert, delete, change, or swap of neighbours.
  - It matches a top name once both drop `-`, `_`, and `.`.
- A name on the list never gets a typosquat finding. Neither does a git, `file:`, `link:`, or bundled package.
- Dependency confusion: for a package on another registry host, the scanner looks up its name on the public registry.
  - A public package with the same version and hash is a mirror copy and gets no finding.
  - Any other public package of that name gets a `warn` worth 40 points.
  - A name the public registry lacks gets an `info` finding. For an unscoped name, use a scope you own or publish a placeholder. For a scoped name, claim the scope.
- To keep private names off the public registry, pass `--no-public-lookup`. The dependency confusion rule then sends nothing.
- If the list download fails, each package version that npm fetches by name gets an `info` finding. It starts with `popular package list unavailable`.
- If a public lookup fails, the package version gets an `info` finding that starts with `npm registry lookup failed`. The registry identity lookups go on.
