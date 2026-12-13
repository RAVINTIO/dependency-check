---
title: "Verification Report - 0000011-licence-sbom"
summary: "Each acceptance criterion checked by a crafted-lockfile probe through the CLI, a live scan of 553 package versions, and named tests."
---
# Verification Report - 0000011-licence-sbom

## What ran

- A probe script ran the CLI `main` on a local folder that held 9 crafted packages.
  - The test fixture fed the packuments through the fetch option.
  - It ran once with no flags, and once with `--allow-licence GPL-3.0-only --no-sbom`.
- The CLI binary scanned a live lockfile of 553 package versions with `--no-reputation`.
- Each run had no GitHub token in the environment. The live run set `NODE_USE_ENV_PROXY=1` to reach the session proxy.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| Brief AC-1 other licence warns 20 | Probe | verified | `GPL-3.0-only` got warn 20. |
| Brief AC-2 weak copyleft warns 10, OR passes | Probe | verified | `LGPL-2.1-only` got warn 10. `(MIT OR GPL-3.0-only)` got no finding. |
| Brief AC-3 missing or custom 10, UNLICENSED 20 | Probe | verified | No licence and `SEE LICENSE IN` each got warn 10. `UNLICENSED` got warn 20. |
| Brief AC-4 licence leaves the approved list | Probe | verified | A version whose previous release was MIT and whose registry licence is GPL got 20 and 10. |
| Brief AC-5 allow list | Probe | verified | With `--allow-licence GPL-3.0-only`, the GPL package and the changed package got no licence finding. |
| Brief AC-6 report fields and SBOM | Probe and live | verified | Each entry held `license` and `integrity`. The SBOM had spec 1.5, mode 600, and 9 components. Live, it held 553 components. |
| Brief AC-7 no SBOM, safe reasons | Probe | verified | With `--no-sbom`, the run printed no SBOM line and wrote 2 files. No reason quoted licence text, including a `<script>` licence. |
| REQ-054 data | Tests | verified | `src/scanner/test/licence.test.mjs:12` |
| REQ-055 rules | Tests | verified | `src/scanner/test/licence-check.test.mjs:46` |
| REQ-056 SBOM and wiring | Tests | verified | `src/scanner/test/sbom.test.mjs:39`, `:111`, `:128`, and `src/scanner/test/cli.test.mjs:947` |

## Live scan

- Decisions: allow 500, warn 51, block 2. The prior live scan gave allow 501, warn 50, block 2.
- The licence check gave 14 weak copyleft findings and 1 missing licence finding.
- The one changed decision belongs to a package with no licence and another 10-point sign.
- The SBOM gave 553 components. 552 held licences and 553 held hashes.
