# ADR-0104: Obfuscated install script block

**Status:** Accepted
**Date:** 2026-12-31
**Decided by:** agent

## Context

North-star item 4 asks the analyser to decode install script payloads and block the malicious ones. Malware often hides its install step in `eval(Buffer.from('..', 'base64').toString())` or `new Function(String.fromCharCode(..))()`. The registry cache keeps only a digest of the install scripts, so the scanner can't read the script text from the packument.

## Options

1. Fold the code argument of each `eval`, `Function`, and `vm` run call. Block when the decoded text loads `child_process`, a network module, or runs more hidden code.
2. Block any install script that holds `eval` of a decoded string, whatever it decodes to.
3. Warn only, and leave the block to a human.

## Decision

Option 1. The scanner reads the install scripts from `package.json` in the tarball. It checks each JavaScript file that a script runs with `node`, and any inline `node -e` code. A hit blocks at any package age. No benign package hides a shell or network call in an install step. Option 2 blocks benign loaders that decode data. Option 3 lets the payload run on install before a human reads the warning.

The decode recursion stops at depth 3, and the folder caps bound the work.

## Consequences

- The benchmark scores the `obfuscated-install` rule. Sample m11 is Python, so recall stays at 2 of 3 until row 0000123 adds Python content. The floor is precision 1 and recall 0.66.
- A package with an install script costs one tarball read. The tarball client caches one summary per version.
