---
title: "Verification Report - 0000009-capability-diff"
summary: "Each acceptance criterion checked by a crafted-release probe through runScan, a live scan against the real npm registry, and named tests."
---
# Verification Report - 0000009-capability-diff

## What ran

- A probe script ran `runScan` on a local folder that held 5 crafted packages.
  - Each package had a 1.0.0 and a 1.0.1 tarball, built with the test fixture packer.
  - The script fed the packuments and tarballs through `osvFetch`, then rendered the Markdown report.
  - It ran once with the check on and once with `capabilityDiff: false`.
- A counting script ran `runScan` on the 553-version probe lockfile against the live npm registry. It ran with the check on and off.
- Each run had no GitHub token in the environment, and no repo file changed. The live run set `NODE_USE_ENV_PROXY=1` to reach the session proxy.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| Brief AC-1 obfuscation warns 40 | Probe | verified | A minified release with a `_0x` name got warn 40, `obfuscated code added since the previous release`. |
| Brief AC-2 child process and dynamic code warn 20 | Probe | verified | The same release, with `import{exec}from"node:child_process"` and `globalThis.eval(`, got 2 warns of 20. The score reached 80. |
| Brief AC-3 network 10, filesystem 5 | Probe | verified | A release that added ``require(`https`)`` and `require('fs')` got 10 and 5 points. |
| Brief AC-4 big patch adds 10 | Probe | verified | Code that grew from 150,004 to 260,036 bytes in a patch release got `patch release grows its code by over half`. |
| Brief AC-5 no download for old, first, or sha1-only | Probe and tests | verified | A release 400 days old and a first release sent 0 tarball requests. `src/scanner/test/capability-diff.test.mjs:128` covers sha1-only. |
| Brief AC-6 unreadable tarball, one download each | Probe and tests | verified | A broken tarball gave 1 info finding with kind `format`. 4 versions sent 5 requests, all unique. `src/scanner/test/tarball.test.mjs:426` covers the share with source diff. |
| Brief AC-7 flag stops downloads, safe reasons | Probe, CLI test, live | verified | With the check off, the probe and the live scan sent 0 tarball requests. The Markdown report held no file name, `_0x`, or `exec`. |
| REQ-048 summary | Tests | verified | `src/scanner/test/capabilities.test.mjs:82` and `src/scanner/test/tarball.test.mjs:408`. |
| REQ-049 rules | Tests | verified | `src/scanner/test/capability-diff.test.mjs:80` to `:205`. |
| REQ-050 wiring | Tests | verified | `src/scanner/test/scan.test.mjs` REQ-050 block and `src/scanner/test/cli.test.mjs:865`. |

## Live scan

- 553 versions sent 228 tarball requests, each unique, with 0 Authorization headers.
- The check gave 0 findings. Decisions stayed at 501 allow, 50 warn, and 2 block, with the check on or off.
- The check added 20 seconds to a 10-second scan.

## Self-corrections

- The review found 4 defects. Minified imports, global `fetch` and `eval` calls, and template literal names went unmatched.
- A code file over the scan cap read as no capabilities, so the next release falsely added them. A duplicate tar entry counted twice.
- Each got a test and a fix before P3.

## Not verified live

- A real recent release that adds a capability. 0 of 112 sampled pairs and 0 of 228 live tarballs did. The crafted probe covers each rule.
