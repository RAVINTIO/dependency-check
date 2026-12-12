---
title: "Verification Report - 0000033-source-diff"
summary: "Each acceptance criterion checked by live scans of real tarballs and commits, by the CLI, and by named tests."
---
# Verification Report - 0000033-source-diff

## What ran

- A probe script ran `runScan` on local lockfiles of 29 real attested packages. Bundles and tarballs came from the live `registry.npmjs.org`.
- The session proxy blocks the GitHub trees API for these repos. The probe served each commit tree from a blobless `git fetch` of the signed commit.
- A second probe hid 2 shipped axios files from its commit tree, to stand in for an injected file.
- The real CLI scanned a `sigstore` 3.0.0 lockfile with and without `--no-source-diff`.
- Each run had no GitHub token in the environment, and no repo file changed.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| Brief AC-1 real tarball, wrong sha512 | Probe and tests | verified | 29 real tarballs read with their registry sha512. `src/scanner/test/tarball.test.mjs:147` lists the 9 sigstore files. `:167` rejects a wrong digest with kind `hash`. |
| Brief AC-2 tree paths, truncated tree | Probe and tests | verified | 27 commit trees parsed through the client. `src/scanner/test/source-tree.test.mjs:104` rejects a truncated tree. |
| Brief AC-3 injected file warns | Probe on axios | verified | axios 1.22.0 with 2 files hidden from its tree got warn 40, `2 tarball files absent from the source commit`. |
| Brief AC-4 root script | Probe and test | verified | The hidden axios `index.js` sits at the root, beside other root `.js` files, and counts. `src/scanner/test/source-diff.test.mjs:118` warns on `install.js` beside `cli.js`. |
| Brief AC-5 build output passes | Probe on 29 packages | verified | 0 source-diff findings across 29 verified packages, among them zod, esbuild, svelte, lucide-react, next, and vite. |
| Brief AC-6 no provenance, no call | Probe | verified | `left-pad` and `semver` 5.7.2 sent 0 tarball and 0 tree calls. With `sourceDiff` off, 2 verified packages sent 0 calls. |
| Brief AC-7 failure gives info | CLI | verified | The real GitHub API answered 403 with a spent quota. `sigstore` 3.0.0 got 1 info finding ending `(rate-limit)`, and the scan exited 0. |
| REQ-040 AC-1 token isolation | Probe and test | verified | All probes counted 0 `Authorization` headers on registry calls. `src/scanner/test/scan.test.mjs` sees the token on the tree call only. |
| REQ-040 AC-2 flag | CLI | verified | `--no-source-diff` dropped the source-diff finding. A misspelt flag exits with the usage line, which lists the flag. |
| Review fixes | Tests | verified | 18 tests cover path normalising, bad headers, type 7, pax bytes, digest keys, doc names, folder trust, name caps, and the gate. |

## Self-corrections

- The first rule flagged 4 of 29 real packages. zod and esbuild build root scripts, svelte builds `compiler/index.js`, and lucide-react builds `dynamic.mjs`.
- The rule changed to need a same-extension source file in the folder, and to pass scripts built from `src/` TypeScript.
- esbuild matched `npm/esbuild-wasm` through one shared `bin/esbuild` file. A weak match now needs its `package.json` name to match.

## Not verified live

- The real GitHub trees API stayed rate-limited for this session's shared address. The probe tree came from `git`, so the live client parse of a real 200 response is `not-verifiable` here. Tests cover the response shape from the GitHub API docs.
