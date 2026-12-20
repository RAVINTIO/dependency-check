# Policy check reference

> This doc covers the checks that apply a team's policy and judge reachability. The [usage guide](usage.md) lists the flags.

The checks in this reference serve npm packages only. They skip packages of other ecosystems ([ADR-0026](adr/0026-ecosystem-adapters-and-lockfile-search.md)).

## Source imports

The scan reads which packages the repo code loads. It keeps the package names only, never the source text.

- A local scan walks the `--path` folder. The walk never follows a link.
- A GitHub scan downloads 1 archive of the default branch. With `--maven`, the Maven resolver reads the same archive.
- The token goes to the GitHub API only. The scanner follows the archive redirect itself, with no token.
- The archive request checks the owner and repo names first, and rejects `.` and `..` ([ADR-0091](adr/0091-security-hardening.md)).
- The reader skips `node_modules`, hidden folders, and files over 1 MB.
- It reads `.js`, `.mjs`, `.cjs`, `.jsx`, `.ts`, `.mts`, `.cts`, `.tsx`, `.vue`, and `.svelte` files.
- It also reads a file with no extension that starts with a `node` shebang, such as a bin script.
- It finds a `from` clause, `import 'name'`, `import()`, `require()`, and `require.resolve()` with a fixed specifier.
- Each word of the root `package.json` scripts also counts, so a CLI that a script runs counts as used.

Each scanned repo entry records the read in `importScan`. It holds the file count, or the reason the scan skipped the read.

The scan skips the read in these cases:

- The archive passes 64 MB, or 256 MB unpacked.
- The repo holds more than 20,000 source files.
- The read finds no source file.
- A local walk visits more than 200,000 folder entries.
- The archive request or the local read fails.
- `--no-imports` turns the read off.

## Unused dependencies

The `unused-dependency` check looks for direct runtime packages that the code never loads.

| Case | Decision | Points |
|------|----------|--------|
| A package in the `dependencies` of the root or a workspace folder that no source file or root script imports | `warn` | 10 |

- Dev, optional, peer, and `@types/` packages never get the finding.
- A skipped import read gives no finding.
- Each lockfile in a repo uses its own direct list. One import read covers the whole repo.
- An npm 6 or Yarn 1 lockfile takes its direct list from the `package.json` beside it. With no readable `package.json`, the check gives no finding.
- A package that the code loads through a computed name gets the finding. Its 10 points alone stay under the default warn threshold of 20.
- A package that only a file over 1 MB loads, such as a committed bundle, also gets the finding.

## Dev-only advisories

OSV records for npm name no vulnerable function. The scanner judges reachability by package instead.

- An advisory `warn` on a dev-only package carries half its points, rounded down. Its reason ends with `Dev only.`.
- A dev-only package never ships with a production install.
- A block stays a block, so malware and KEV advisories keep their weight.
- A Yarn 1 package is dev-only when only root dev dependencies reach it. The [lockfile forms reference](lockfile-forms.md) gives the rule.

## Allowlist

To accept a package for one scan, pass `--allow-package NAME`. To accept one version only, pass `--allow-package NAME@VERSION`. Repeat the flag for each entry.

- A matching package version decides `allow` and gains an `info` finding with check id `allowlist`.
- Its score and other findings stay in the report, so the decision stays auditable.
- A block finding keeps the `block` decision.
