# Design - 0000035-npm-lockfile-forms

## Feature
- Problem: The npm adapter reads `package-lock.json` versions 2 and 3 only. Repos on `npm-shrinkwrap.json`, npm 6 lockfiles, or classic `yarn.lock` go unscanned.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000034-ecosystem-adapters-2026-12-13/` and code in `src/scanner/`)
- Feature ID: 0000035-npm-lockfile-forms
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-060: As a repo owner, I see `npm-shrinkwrap.json` scanned like `package-lock.json`.
  - US-061: As a repo owner, I see an npm 6 lockfile scanned, with direct flags from `package.json`.
  - US-062: As a repo owner, I see a classic `yarn.lock` scanned, with direct and dev flags from `package.json`.
  - US-063: As a repo owner, I see a note when the scan could not set direct or dev flags.
- Acceptance criteria confirmed: 6 (AC-1 to AC-6 in `feature-brief.md`)
- Constraints: zero runtime dependencies. Reasons carry constants and paths only.
- Integrations: the GitHub contents endpoint, for the lockfile and its `package.json`.

## Architecture Layer
- Latency target: at most 1 extra contents call per npm 6 or yarn lockfile.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: a 5000-entry `yarn.lock` parses in under 1 second. The 50,000,000-character lockfile cap applies to every form.
- Security: the `package.json` path comes from the lockfile path, and the client encodes each segment. The manifest read has its own size cap.
- Auth: unchanged. The token goes to the API host only.
- Data classification: internal. The report holds package names and a note, never file contents.
- Observability: an optional `note` on a lockfile entry.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner` adds these modules:
  - `lib/lockfile-v1.mjs`, the npm 6 lockfile parser
  - `lib/yarn-lock.mjs`, the classic `yarn.lock` reader and parser
  - `lib/manifest.mjs`, the `package.json` reader that lists root, dev, optional, and workspace fields
- `lib/lockfile.mjs` sends a version 1 lockfile to the v1 parser.
- `lib/ecosystems.mjs`: the npm adapter reads three names. It gains `manifestFor(name, text)`, which names the companion file or null.
- `lib/scan.mjs` reads the companion before the parse, and adds the note to the lockfile entry.
- The lockfile entry gains an optional `note`. The proposal sits at `src/scanner/docs/migrations/proposed-lockfile-note.md`.
- Data ownership: `scanner` owns the scan report and SBOM files.
- Deployment: unchanged.
- API versioning: the report keeps `schemaVersion: 1`. The data contract moves to 1.6.0.
- Version: 0.14.0 to 0.15.0

## Rules

| Condition | Outcome |
|-----------|---------|
| `npm-shrinkwrap.json` or `package-lock.json` with `lockfileVersion` 2 or 3 | The 0.14.0 parser reads it |
| Either name with `lockfileVersion` 1 | The v1 parser walks the nested `dependencies` tree |
| A v1 entry whose version starts with `file:` | The entry gives no record. The packages nested under it scan |
| A v1 entry with any other version that is not a plain version | The lockfile reads as unread, with the entry named |
| `yarn.lock` with a `__metadata:` block | Unread: `Yarn 2+ lockfile is not supported yet` |
| A yarn entry keyed `link:`, `portal:`, `file:`, or `workspace:` | No record. Its edges still count for reach |
| A yarn key that mixes a folder range with another range | The lockfile reads as unread |
| A runtime root whose range matches no specifier | Every version of the name counts as a root. A dev root needs one match |
| A yarn alias `alias@npm:real@range` | The package takes the real name |
| A yarn entry with no `integrity` and a 40-hex `#` fragment on `resolved` | When no copy has an integrity line, integrity becomes `sha1-{base64}`. The fragment leaves `resolved` |
| A v1 lockfile or `yarn.lock` | The scan reads the `package.json` in the same folder |
| A readable manifest | Direct: a name in `dependencies`, `devDependencies`, `optionalDependencies`, or `peerDependencies`. The unused rule reads `dependencies` |
| Yarn dev flag | True when root `devDependencies` reach the package and root `dependencies` and `optionalDependencies` do not |
| A missing or unreadable manifest | No package reads direct, and no Yarn package reads dev. npm 6 dev flags still come from the lockfile. The entry notes `package.json not read: {reason}` |
| A manifest with `workspaces` beside a `yarn.lock` | No package reads dev. The note reads `workspace manifests not read: dev flags unknown` |
| A folder with two lockfiles | Both scan |

- Yarn depth reads 1 for a direct package and 2 for the rest, as `yarn.lock` holds no tree.
- An npm 6 depth counts the nesting, as the v2 path counts `node_modules` segments.
- A yarn value may sit in double quotes or bare. A quoted value unescapes `\"` and `\\`.

## Component Paths
- src/scanner/
- docs/
- README.md
- package.json
- product.yml

## Scope
- In: shrinkwrap, npm 6 lockfiles, classic `yarn.lock`, the companion manifest read, the lockfile note, and a Yarn 2+ unread reason.
- Out: `pnpm-lock.yaml` and Yarn 2+ lockfiles (row 0000052).
- Deferred: Yarn workspace manifests. A backlog entry holds it.

## Assumptions
- Real npm 6 lockfiles record a plain version for registry entries. Impact if wrong: the lockfile reads as unread, and the run exits 4.

## Risks
- A yarn lockfile with an unusual layout fails to parse. Likelihood medium, impact medium. The parser reads real lockfiles in tests, and a failure fails closed.
- A workspace root marks no package dev, so dev-only advisories warn at full weight. Likelihood high, impact low. The note names the gap.
- Both npm lockfiles in one folder double-count packages. Likelihood low, impact low. Each package names its lockfile.
- The manifest read costs a GitHub call per lockfile. Likelihood medium, impact low. Only v1 and yarn lockfiles read one.

## Dependencies
- Upstream: GitHub REST API, plus every source the checks already use.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-064 - shrinkwrap | ravintio-implement | Adapter name list and search |
| REQ-065 - npm-v1 | ravintio-implement | Nested tree parser and manifest direct flags |
| REQ-066 - yarn-classic | ravintio-implement | Line reader, alias rules, and dev reachability |
| REQ-067 - manifest-note | ravintio-implement | Companion read, note field, and docs |

## Repo Instructions
None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 13 Dec 2026 @ 02:17 PM UTC
