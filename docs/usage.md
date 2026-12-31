# Run a dependency scan

> This doc tells you how to run the scanner and read its report. CI checks the JSDoc types of this code with strict `tsc` ([ADR-0097](adr/0097-strict-jsdoc-type-check.md)).

## Before you start

- Install Node.js 22 or later.
- To scan GitHub, create a token that can read your repos and your organisations' repos.
- If an organisation enforces SAML SSO, authorise the token for that organisation.
- Copy the token with no spaces or line breaks. The scanner rejects any whitespace or control character before it calls GitHub.
- Allow HTTPS calls to `api.osv.dev`, `api.first.org`, `raw.githubusercontent.com`, `github.com`, `registry.npmjs.org`, `pypi.org`, `files.pythonhosted.org`, `rubygems.org`, `repo.packagist.org`, `packagist.org`, `api.nuget.org`, `pub.dev`, `hex.pm`, `hackage.haskell.org`, `index.crates.io`, `crates.io`, `repo1.maven.org`, `pypistats.org`, and `cran.r-project.org`. It reads advisories, release data, provenance, tarballs, and similar public data. It sends no token.
- Allow HTTPS calls to `api.deps.dev`. The licence and maintenance checks read Scorecard, project, and version data.
- Some checks download package files ([ADR-0099](adr/0099-young-npm-redirect-block.md), [ADR-0104](adr/0104-obfuscated-install-block.md), [ADR-0106](adr/0106-pypi-content-signals.md), [ADR-0107](adr/0107-rubygems-content-signals.md)). They read young npm tarballs, npm tarballs with install scripts, and young PyPI and gem release files.
- Allow HTTPS calls to `api.github.com`. Source diffs, Yarn workspaces, and Swift reputation read repos there. Without a token, GitHub allows 60 calls an hour.
- The scan keeps at most 8 requests in flight per host. If you use an HTTPS proxy, set `NODE_USE_ENV_PROXY=1` with `HTTPS_PROXY`, or every lookup fails.

## Scan every repo

1. Set the token in your shell: `export GITHUB_TOKEN=...`.
2. From the repo root, run `node src/scanner/bin/dependency-check.mjs scan`.
3. Read the report paths and decision counts that the command prints.

The scanner reads every supported lockfile, manifest, and workflow file outside `node_modules` on each repo's default branch. The [lockfile forms reference](lockfile-forms.md) links each ecosystem's reference.

The report marks a lockfile `skipped`, with the reason, in these cases:

- The lockfile is over 50,000,000 bytes, or the scanner can't fetch it.
- The repo holds more than 100 lockfiles. The scanner reads the 100 shallowest.
- In a local scan, the lockfile path holds a non-file, or the file grew during the read.
- The lockfile is a form the scanner can't read, or a field has the wrong type.
- A lockfile entry has no version, or a name or version that npm would never write.
- In a local scan, the lockfile is a symbolic link or fails to open for good. The scanner never follows a link.

## Scan one folder

Run `node src/scanner/bin/dependency-check.mjs scan --path ../my-app`. The scan reads every lockfile in `../my-app` and needs no token.

## Flags

| Flag | Default | Meaning |
|------|---------|---------|
| `--out DIR` | `reports` | The folder for the report files |
| `--path DIR` | none | Scan one local folder in place of GitHub |
| `--warn-threshold N` | `20` | The score, 1 to 100, that gives `warn` |
| `--no-public-lookup` | off | Send no private or unresolved PyPI name to a public registry |
| `--no-source-diff` | off | Download no tarball and read no commit tree |
| `--no-capability-diff` | off | Skip the capability diff and its downloads |
| `--no-reputation` | off | Skip the reputation check and its search calls |
| `--allow-licence ID` | none | Treat one licence id as approved. Repeatable |
| `--no-sbom` | off | Write no CycloneDX SBOM files |
| `--no-sarif` | off | Write no SARIF files |
| `--no-vex` | off | Write no VEX files |
| `--cache-dir DIR` | see below | The registry read cache folder |
| `--no-cache` | off | Skip the one-hour read cache |
| `--allow-package SPEC` | none | Accept a package or `NAME@VERSION` unless it blocks. Repeatable |
| `--no-imports` | off | Skip the source import read |
| `--allow-skips` | off | Exit 0, not 4, when a lockfile goes unread |
| `--maven` | off | Resolve Maven projects in either mode, which runs repo code. See [Java with Maven](java-maven.md) |
| `--sbt` | off | Resolve sbt projects the same way. See [Scala](scala-packages.md) |

The cache folder defaults to `dependency-check` under `XDG_CACHE_HOME`, `LOCALAPPDATA`, or `~/.cache` (ADR-0082). Each flag with a value takes one value and appears at most once. The scanner checks `--path` and creates `--out` before the scan.

## Exit codes

| Code | Meaning |
|------|---------|
| 0 | No package version got `block` |
| 1 | At least one package version got `block` |
| 2 | The scan stopped on an error, such as a wrong flag or a failed write. The message names the cause. |
| 3 | The scan stopped at a GitHub rate limit. The message gives the reset time if GitHub sends one. |
| 4 | No block, but a found lockfile went unread or the run scanned none. A repo without lockfiles never triggers it alone. |

If a rate limit stops the scan after one or more repos, the scanner reports those repos. The exit code is then 1 if the report holds a `block`, else 3. Stderr says the report is partial.

## Read the report

Each run writes `scan-{timestamp}.json` and `scan-{timestamp}.md` in the output folder.

- The report files have mode 0600, so only your user account can read them.
- A run never replaces a file. If a report name exists, the scanner adds a suffix from `-1` to `-99` to both names.
- If a write fails, the scanner removes the files it made and exits 2.
- The JSON report lists every repo and every package version with its score, decision, and findings.
- Each scanned repo also gets a SARIF file for code scanning and a VEX file.
- The Markdown report gives the decision counts and the status of each repo. Its tables list only the package versions that did not get `allow`.
- The Markdown report shows each value as plain text on one line. It escapes Markdown and HTML marks and shows hidden or control characters as `?`.
- Each finding names the check that fired and the reason. The [check reference](checks.md) leads to the decisions and points of each check.
- A package with no valid integrity hash gets a `warn` worth 20 points. Git, `file:`, `link:`, and bundled packages get a 0-point `info`, as npm never hashes them.
- If a check fails on a package, the package gets a `warn` worth 20 points. The finding names the failed check, and the scan goes on.
