# Design - 0000006-build-provenance

## Feature
- Problem: The scanner cannot tell whether a GitHub workflow built a tarball from the repo it names. A stolen publish token can ship a version without provenance, and nothing flags it.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000005-name-traps-2026-12-12/` and code in `src/scanner/`)
- Feature ID: 0000006-build-provenance
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-032: As a repo owner, I get each attested version's bundle once per scan, so that the scanner can verify it.
  - US-033: As a repo owner, I see a block when a bundle's signature or hash fails, so that I catch a forged build claim.
  - US-034: As a repo owner, I see a warn when a version lacks provenance that earlier versions had, to catch a stolen publish token.
- Acceptance criteria confirmed: 7 (AC-1 to AC-7 in `feature-brief.md`)
- Constraints: zero runtime dependencies. The GitHub token never goes to the registry. Reasons quote no bundle or registry text.
- Integrations: the npm attestations endpoint, and the registry client from ADR-0015.

## Architecture Layer
- Latency target: 100 bundles verify in under 2 seconds.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: one attestation call per attested name and version, at most 8 at once.
- Security: no credential. The trust root is public Sigstore data that ships in the code.
- Data privacy: only registry-host entries get a lookup. Those names already reach the registry.
- Observability: a lookup failure appears as an info finding on each attested version.
- Cost boundary: not constrained. The registry is free.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner` adds these modules, wired in `lib/scan.mjs`:
  - `lib/attestations.mjs`, the attestation client
  - `lib/sigstore.mjs`, the bundle verifier
  - `lib/trust-root.mjs`, the embedded Fulcio and Rekor keys
  - `lib/checks/build-provenance.mjs`, the rules
- The registry client's slim cache gains a provenance mark and a repository URL per version.
- Data ownership: `scanner` owns the scan report files. Findings gain the check id `build-provenance`, and the report shape stays the same.
- Deployment: unchanged.
- API versioning: the report keeps `schemaVersion: 1`, because no field changes.
- Version: 0.6.0 (minor bump from 0.5.0)

## Rules

| Condition | Decision | Points |
|-----------|----------|--------|
| No provenance, and no earlier stable version of its release line has it | no finding | - |
| No provenance on a stable version, and an earlier stable version of its release line has it | warn | 40 |
| Provenance listed, but the endpoint answers 404 or holds no readable SLSA bundle | warn | 40 |
| The subject purl or sha512 differs from the entry | block | 100 |
| The DSSE signature fails with the certificate key | block | 100 |
| The trust chain, the timestamp, the log body, or the validity window fails | warn | 40 |
| The statement repo differs from the certificate's source repo | block | 80 |
| The certificate names no GitHub Actions source repo | warn | 40 |
| The certificate's source repo differs from the version's repository field | warn | 40 |
| Every check passes | info | 0 |
| The lookup fails on the network, a 429, or a 5xx | info | 0 |

## Component Paths
- src/scanner/
- docs/
- README.md
- package.json
- product.yml

## Scope
- In: the attestation client, the Sigstore verifier, the embedded trust root, the provenance rules, and the dropped attestation rule.
- Out: the npm publish attestation, Merkle inclusion proofs, RFC 3161 timestamps, and TUF refresh.
- Deferred: the tarball-to-source file diff, in row 0000033-source-diff.

## Assumptions
- Fulcio and Rekor keep the keys in the embedded trust root. Impact if wrong: new bundles warn with 40 points until the root updates.

## Risks
- A key rotation makes every bundle signed after it warn. Likelihood low, impact medium. The warn never blocks, and the root records its source.
- A maintainer moves a build off GitHub Actions and drops provenance. Likelihood medium, impact low. The drop warns with 40 points and never blocks alone.
- A crafted bundle crashes the verifier. Likelihood low, impact medium. Each step runs in a guard, and a parse error gives the 40-point warn.

## Dependencies
- Upstream: npm registry, OSV, EPSS, KEV, npm-high-impact on GitHub, GitHub REST API.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-033 - attestation-client | ravintio-implement | HTTP client tested through an injected `fetch` |
| REQ-034 - sigstore-verify | ravintio-implement | Pure crypto checks over a real bundle fixture |
| REQ-035 - provenance-rules | ravintio-implement | Rules over the clients and the verifier |
| REQ-036 - provenance-wiring | ravintio-implement | Slim cache fields, scan wiring, and test fakes |

## Repo Instructions
None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 12 Dec 2026 @ 03:13 PM UTC
