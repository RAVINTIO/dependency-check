# dependency-check

`dependency-check` reviews the npm dependencies of every GitHub repo that your token can read. It scores each package version and decides `allow`, `warn`, or `block`.

## What it checks

- Integrity: each package needs a valid hash, unless npm never hashes its source.
- Known vulnerabilities: each package version gets a lookup in OSV, with malware blocked.
- Exploit weight: CISA KEV and EPSS raise the weight of an advisory.

## Quick start

1. Install Node.js 22 or later. The scanner has no npm dependencies.
2. Set a GitHub token: `export GITHUB_TOKEN=...`.
3. Run `node src/scanner/bin/dependency-check.mjs scan`.
4. Read the JSON and Markdown reports in the `reports` folder.

To scan one local folder with no token, run `node src/scanner/bin/dependency-check.mjs scan --path ../my-app`.

## Learn more

- The usage guide in `docs/usage.md` covers flags, exit codes, and the report.
- The report schema is in `src/scanner/docs/data-contract.md`.
- The design decisions are in `docs/decisions-index.md`.

## Test

Run `npm test`.
