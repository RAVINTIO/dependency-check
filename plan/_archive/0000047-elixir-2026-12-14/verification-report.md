---
title: "Verification Report - 0000047-elixir"
summary: "Acceptance criteria checked by scanning real Mix lockfiles."
---
# Verification Report - 0000047-elixir

## Setup

The agent copied the `hexpm/hexpm` `mix.lock` into a scratch folder. It also wrote a lockfile that pins `plug` 1.3.0, and one with a `:path` entry. It ran `dependency-check scan --path {dir}` with no token.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| AC-1 records | CLI run and test | verified | hexpm: 159 records. `mix-lock.test.mjs` covers a renamed Hex entry |
| AC-2 hashes and note | CLI run and test | verified | 157 Hex records took `sha256-` integrity. The 2 git records resolve to their commits. The lockfile entry notes no direct flags |
| AC-3 Elixir checks | CLI run | verified | `plug` 1.3.0 warned on GHSA-2q6v-32mr-8p8x and another advisory. The SBOM lists `pkg:hex/plug@1.3.0` |
| NFR-104 fail closed | CLI run | verified | Exit 4 for a `:path` entry |
| NFR-103 stability | Test | verified | The full suite passed in a clean clone |

Not verifiable: a GitHub-mode scan, as the session proxy refuses GitHub API repo reads.
