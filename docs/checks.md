# Check reference

> This doc lists each check that makes network calls, when it fires, and how many points it gives. The [usage guide](usage.md#read-the-report) covers the `integrity-missing` check.

## Known vulnerabilities

The `known-vulnerability` check looks up each package version in OSV. Each advisory gives one finding.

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

## Exploit weight

The `known-vulnerability` check also weighs each advisory by how likely an attacker is to use it.

- If CISA lists a CVE of the advisory in KEV, the finding gets `block` with at least 80 points. Its reason says `Listed in CISA KEV.`.
- An EPSS score of 0.5 or more adds 30 points. A score of 0.1 or more adds 15. The reason shows the score, such as `EPSS 0.62.`.
- Malware findings stay at `block` with 100 points.
- If the fix needs a higher major version, or a higher minor version under `0.x`, the reason says `a breaking upgrade`.
- The JSON `advisory` also holds `cves`, `epss`, `kev`, and `breakingFix`.
- If EPSS or KEV fails, the other feed still applies. After an EPSS failure, findings keep any EPSS score fetched earlier in the run. Each affected package version gets an `info` finding that starts with `exploit data unavailable`. The scanner never retries a failed feed during a run.

## Registry identity

The `registry-identity` check compares each package version with the npm registry. It fetches each package name once per run, with at most 8 calls at once.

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

- The check compares hashes only where the lockfile and the registry share an algorithm. The registry must hold every lockfile digest of that algorithm. With no shared algorithm, the package version gets an `info` finding.
- Git, `file:`, `link:`, and bundled packages get an `info` finding and no registry call. So does a package with no `resolved` URL.
- A scoped package that the registry does not know gets an `info` finding. The registry answers 404 to a private package when the call has no token.
- A package that resolves to any host but `registry.npmjs.org` or `registry.yarnpkg.com` gets an `info` finding and no call from this check. The name traps check can look up that name on the public registry.
- After a network failure, a timeout, a 429, or a 5xx answer, the scanner sends no more registry calls in that run. Packages fetched before the failure keep their findings. Each affected package version gets an `info` finding that starts with `npm registry lookup failed`.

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

## Build provenance

The `build-provenance` check verifies npm provenance. A provenance bundle is a Sigstore-signed claim that a GitHub workflow built the tarball from a named repo.

- The check covers each package version that the registry identity check covers.
- If the npm registry marks the version as attested, the scanner fetches its SLSA provenance bundle once per run.
- The scanner verifies the bundle with a copy of Sigstore's public trust root that ships in the code.

The check gives each version one finding at most. For an attested version, the first row that applies sets it.

| Case | Decision | Points |
|------|----------|--------|
| The registry marks provenance, but the bundle is missing or unreadable | `warn` | 40 |
| The bundle signature fails | `block` | 100 |
| The bundle names another package version or another sha512 hash | `block` | 100 |
| The certificate chain, its validity at log time, the signed log timestamp, or the log entry fails a trust step | `warn` | 40 |
| The signing certificate names no GitHub Actions source repo | `warn` | 40 |
| The bundle names a repo other than the one in its signing certificate | `block` | 80 |
| The signing certificate's repo differs from the GitHub repo in the version's `repository` field | `warn` | 40 |
| The bundle passes every step | `info` | 0 |
| A stable version has no provenance, but an earlier stable version of its release line has it | `warn` | 40 |

- The hash comes from the lockfile, or from the registry if the lockfile holds no sha512 hash. If neither holds one, the check compares the name and version only.
- A subject mismatch blocks even when a trust step fails. A trust failure warns even when the repos differ.
- A log entry with no signed timestamp, such as one from Rekor v2, fails the trust step.
- A release line is the major version, or the major and minor under 0. Prereleases and backports on an older major never count as a drop.
- An unattested version that does not match the drop row gets no finding. The check also skips a version that the registry lacks or fails to return.
- A 404 from the attestations endpoint counts as a missing bundle.
- If the endpoint answers 429 or 5xx, or sends no answer, the version gets an `info` finding. It starts with `provenance lookup failed`. Later attestation calls in the run stop.
