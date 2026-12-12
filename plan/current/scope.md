---
title: "Scope - registry-identity"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.4.0"
---
# Scope - registry-identity

**Feature:** 0000004-registry-identity
**Version:** 0.4.0

## In Scope
- A registry client with a run-wide cache per name, a 30-second timeout, and at most 8 calls at once.
- The `registry-identity` check for a missing package or version, a hash mismatch, and a tarball URL mismatch.
- A warn for a plain HTTP tarball URL on the npm registry host.
- Age warns for a version under 7 days old and a package under 30 days old.
- Skip rules for git, `file:`, `link:`, bundled, and other-registry entries.

## Out of Scope
- Typosquatting and dependency confusion. Roadmap row 10 adds them.
- Provenance and tarball contents. Roadmap row 11 adds them.
- Deprecated flags. Roadmap row 12 adds them.
- A CLI option for the age limits.
- An availability target for a local CLI.

## Deferred
- None.
