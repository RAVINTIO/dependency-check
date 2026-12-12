# Run a dependency scan

> This doc tells you how to run the scanner and read its report.

## Before you start

- Install Node.js 22 or later.
- To scan GitHub, create a token that can read your repos and the repos of your organisations.
- If an organisation enforces SAML SSO, authorise the token for that organisation.
- Copy the token with no spaces or line breaks. The scanner refuses any whitespace or control character before it calls GitHub.
- Allow HTTPS calls to `api.osv.dev`, `api.first.org`, `raw.githubusercontent.com`, and `registry.npmjs.org`. The scanner reads advisories, EPSS scores, the CISA KEV list, and package metadata there, and sends them no token.
- If your network sends HTTPS through a proxy, set `NODE_USE_ENV_PROXY=1` with `HTTPS_PROXY`. Node.js `fetch` ignores the proxy otherwise, and every advisory and registry lookup fails.

## Scan every repo

1. Set the token in your shell: `export GITHUB_TOKEN=...`.
2. From the repo root, run `node src/scanner/bin/dependency-check.mjs scan`.
3. Read the report paths and decision counts that the command prints.

The scanner reads the root `package-lock.json` of each repo's default branch. If the scanner can't fetch or parse that file, the report marks the repo `skipped` and gives the reason.

The report also skips a repo in these cases:

- The lockfile is over 50,000,000 bytes. The scanner reads no further than that size.
- In a local scan, the lockfile path holds a directory or another non-file.
- In a local scan, the lockfile grew while the scanner read it.
- The lockfile has a `lockfileVersion` other than 2 or 3, or a field of the wrong type.
- A lockfile entry has no version, or a name or version that npm would never write. The reason names the entry.
- In a local scan, the lockfile fails to open for a lasting cause, such as a link loop. The reason gives the error code.

## Scan one folder

Run `node src/scanner/bin/dependency-check.mjs scan --path ../my-app`. The scan reads `../my-app/package-lock.json` and needs no token.

## Flags

| Flag | Default | Meaning |
|------|---------|---------|
| `--out DIR` | `reports` | The folder for the report files |
| `--path DIR` | none | Scan one local folder in place of GitHub |
| `--warn-threshold N` | `20` | The score from 1 to 100 at which a package version gets `warn` |

Each flag takes one value and appears at most once. The scanner checks the `--path` folder and creates the `--out` folder before the scan starts.

## Exit codes

| Code | Meaning |
|------|---------|
| 0 | No package version got `block` |
| 1 | At least one package version got `block` |
| 2 | The scan stopped on an error, such as a wrong flag, a rejected token, a missing `--path` folder, or a failed report write. The message names the cause. |
| 3 | The scan stopped at a GitHub rate limit, including a 429 or a secondary limit. The message gives the reset time when GitHub sends one. |

If a rate limit stops the scan after at least one repo, the scanner writes a partial report of the repos scanned so far. The exit code is then 1 if the report holds a `block`, else 3. Stderr says the report is partial.

If you pipe the output into a command that closes early, such as `head`, the scanner's exit code follows the scan.

## Read the report

Each run writes `scan-{timestamp}.json` and `scan-{timestamp}.md` in the output folder.

- The scanner writes the report files with mode 0600, so only your user account can read them.
- A run never replaces a file. If a report name exists, the scanner adds a suffix from `-1` to `-99` to both names.
- If a write fails, the scanner removes the files it made and exits 2.
- The JSON report lists every repo and every package version with its score, decision, and findings.
- The Markdown report gives the decision counts and the status of each repo. Its tables list only the package versions that did not get `allow`.
- The Markdown report shows each value as plain text on one line. It escapes Markdown and HTML marks and shows hidden or control characters as `?`. It cuts a value at 300 characters and adds `...`. The JSON report keeps the full value.
- Each finding names the check that fired and the reason.
- A package with no valid integrity hash gets a `warn` worth 20 points. Git, `file:`, `link:`, and bundled packages get an `info` worth 0 points instead, as npm never hashes them.
- If a check fails on a package, the package gets a `warn` worth 20 points. The finding names the failed check, and the scan goes on.

## Read the advisory findings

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

## Read the registry identity findings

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

- The check compares hashes only where the lockfile and the registry share an algorithm. With no shared algorithm, the package version gets an `info` finding.
- Git, `file:`, `link:`, and bundled packages get an `info` finding and no registry call. So does a package with no `resolved` URL.
- A scoped package that the registry does not know gets an `info` finding. The registry answers 404 to a private package when the call has no token.
- A package that resolves to any host but `registry.npmjs.org` or `registry.yarnpkg.com` gets an `info` finding and no registry call. A private package name never reaches the public registry.
- After a network failure, a timeout, a 429, or a 5xx answer, the scanner sends no more registry calls in that run. Packages fetched before the failure keep their findings. Each affected package version gets an `info` finding that starts with `npm registry lookup failed`.

## Read the exploit weight

The check also weighs each advisory by how likely an attacker is to use it.

- If CISA lists a CVE of the advisory in KEV, the finding gets `block` with at least 80 points. Its reason says `Listed in CISA KEV.`.
- An EPSS score of 0.5 or more adds 30 points. A score of 0.1 or more adds 15. The reason shows the score, such as `EPSS 0.62.`.
- Malware findings stay at `block` with 100 points.
- If the fix needs a higher major version, or a higher minor version under `0.x`, the reason says `a breaking upgrade`.
- The JSON `advisory` also holds `cves`, `epss`, `kev`, and `breakingFix`.
- If EPSS or KEV fails, the other feed still applies. After an EPSS failure, findings keep any EPSS score fetched earlier in the run. Each affected package version gets an `info` finding that starts with `exploit data unavailable`. The scanner never retries a failed feed during a run.
