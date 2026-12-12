---
title: "Scope - source-diff"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.7.0"
---
# Scope - source-diff

**Feature:** 0000033-source-diff
**Version:** 0.7.0

## In Scope
- A tarball reader that downloads, checks, unzips, and lists each verified version's tarball in memory.
- A source tree client for the GitHub commit that the provenance certificate names.
- A rule that warns on tarball files absent from the source, beside source files or at the root.
- The source commit from the verifier, the repository folder in the registry cache, and the `--no-source-diff` flag.

## Out of Scope
- File content comparison. The diff compares paths only.
- Versions without verified provenance.
- Source hosts other than GitHub.
- An availability target for a local CLI.

## Deferred
- None.
