# Run a dependency scan

> This doc tells you how to run the scanner and read its report.

## Before you start

- Install Node.js 22 or later.
- Create a GitHub token that can read your repos and the repos of your organisations.
- If an organisation enforces SAML SSO, authorise the token for that organisation.

## Scan every repo

1. Set the token in your shell: `export GITHUB_TOKEN=...`.
2. From the repo root, run `node src/scanner/bin/dependency-check.mjs scan`.
3. Read the report paths and decision counts that the command prints.

The scanner reads the root `package-lock.json` of each repo's default branch. A repo without one appears in the report as `skipped`.

## Scan one folder

Run `node src/scanner/bin/dependency-check.mjs scan --path ../my-app`. The scan reads `../my-app/package-lock.json` and needs no token.

## Flags

| Flag | Default | Meaning |
|------|---------|---------|
| `--out DIR` | `reports` | The folder for the report files |
| `--path DIR` | none | Scan one local folder in place of GitHub |
| `--warn-threshold N` | `20` | The score from 1 to 100 at which a package version gets `warn` |

## Exit codes

| Code | Meaning |
|------|---------|
| 0 | No package version got `block` |
| 1 | At least one package version got `block` |
| 2 | The scan can't run or finish: a usage error, a token problem, a failed repo list, or an unexpected error |
| 3 | GitHub rate limit. The message gives the reset time. |

## Read the report

Each run writes `scan-{timestamp}.json` and `scan-{timestamp}.md` in the output folder.

- The JSON report lists every repo and every package version with its score, decision, and findings.
- The Markdown report lists only the package versions that did not get `allow`.
- Each finding names the check that fired and the reason.
