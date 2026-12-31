# Provenance check reference

> This doc lists the checks that tie a package version to the source that built it. The [check reference](checks.md) covers the other network checks. CI checks the JSDoc types of this code with strict `tsc` ([ADR-0097](adr/0097-strict-jsdoc-type-check.md)).

The checks in this reference serve npm packages only. They skip packages of other ecosystems ([ADR-0026](adr/0026-ecosystem-adapters-and-lockfile-search.md)). The tarball summary also lists the code files that redirect the page, for the young redirect block ([ADR-0099](adr/0099-young-npm-redirect-block.md)). It also lists the files that copy a known campaign ([ADR-0108](adr/0108-campaign-fingerprints.md)). It also lists the install files that hide a payload or send secrets, for the install blocks ([ADR-0104](adr/0104-obfuscated-install-block.md), [ADR-0105](adr/0105-exfiltration-rule.md)). The same tar reader opens PyPI sdists and `.gem` files ([ADR-0107](adr/0107-rubygems-content-signals.md)). `redirect-sibling-study.mjs` measures the rule over every package of one npm account. `young-tarball-study.mjs --package-gate` measures false positives at any version age. ADR-0099 records both results.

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

## Source diff

The `source-diff` check compares a tarball with the commit that built it. It flags tarball files that the source commit lacks, such as code that a stolen publish token added.

- The check covers each version whose provenance bundle passes every step of the build provenance check.
- The bundle's signing certificate names the source repo and commit. Without both, the check downloads nothing.
- The scanner downloads the tarball from the npm registry and checks its sha512 hash before it unzips it.
- The scanner reads the commit's file tree from the GitHub API, with your token if you set one.
- The `--no-source-diff` flag turns the check off.

The check finds the package folder in the commit in this order:

1. The version's `repository.directory` field, if the best file match or a matching `package.json` name backs it.
2. The one folder whose files match the most tarball files, if it matches at least half of them.
3. The folder whose `package.json` names the package: the best matches first, then the nearest. The check reads 20 names at most.

The check gives each version one finding at most.

| Case | Decision | Points |
|------|----------|--------|
| A tarball file is absent from the commit, and its folder in the commit holds a file with the same extension | `warn` | 40 |
| Every other absent file | none | 0 |
| The commit holds no folder for the package | `info` | 0 |
| The scanner fails to read the tarball or the tree, or a cap stops the read | `info` | 0 |

- One `warn` counts every flagged file. The reason gives the count, never a path.
- A file in a build folder such as `dist/` counts only if the commit holds that folder with a file of the same extension.
- A built `index.js` never counts if its commit folder holds only `.ts` and `.json` files.
- The rule treats the root folder like any other. A root `install.js` warns only if the root of the commit holds a `.js` file.
- These files never count: `.d.ts`, `.d.mts`, `.d.cts`, `.map`, `.tsbuildinfo`, and the root `package.json`.
- Licence, readme, changelog, history, notice, authors, and contributors files never count, unless they carry a script extension.
- A `.js`, `.mjs`, or `.cjs` file never counts if the commit holds its TypeScript source. The check looks beside the file and at the same path under `src/`. For a file in a build folder such as `lib/`, it also looks under `src/` in place of `lib/`.
- The tarball reader normalises paths and skips a damaged tar header, as npm does when it installs.
- If the tarball hash differs from the expected sha512, the check gives no finding. The registry identity check blocks a lockfile hash that differs from the registry.

The scanner limits its downloads and calls:

- The [capability diff check](capability-checks.md) reuses each tarball that this check downloads, so a run downloads a tarball once.
- The scanner downloads 4 tarballs at once at most. A tarball over 64 MB, or over 256 MB unzipped, gets an `info` finding.
- The [source import read](policy-checks.md) uses the same tar reader and size limits on repo archives.
- An npm 429, a 5xx answer, or a network failure stops later tarball downloads in the run. Each version left gets an `info` finding.
- A GitHub rate limit, a 5xx answer, or a network failure stops later GitHub calls by the check. Each version left gets an `info` finding.
- Each source commit costs 1 tree call. The folder search for a version can add up to 21 `package.json` reads.
- Without a token, GitHub allows 60 calls an hour, so set `GITHUB_TOKEN` for a large local scan.

GitHub API reads that carry the token follow a redirect only within the API host, so a renamed repo still reads ([ADR-0091](adr/0091-security-hardening.md)).
