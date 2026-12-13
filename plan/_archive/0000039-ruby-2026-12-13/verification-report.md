---
title: "Verification Report - 0000039-ruby"
summary: "Acceptance criteria checked by scanning real Gemfile lockfiles."
---
# Verification Report - 0000039-ruby

## Setup

The agent copied the `rails/rails` and `discourse/discourse` `Gemfile.lock` files into scratch folders. It also wrote a lockfile with a spec line it cannot read. It ran `dependency-check scan --path {dir}` with no token.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| AC-1 records | CLI run | verified | rails: 219 gem records. discourse: 293 gem records |
| AC-2 flags and hashes | CLI run | verified | rails: 107 direct gems. discourse: 168 direct gems and no hash finding |
| AC-3 Ruby checks | CLI run | verified | rails: 20 gems with advisories. `rack-session` and `websocket-driver` blocked on critical advisories, exit 1 |
| NFR-088 fail closed | CLI run | verified | Exit 4 with `Gemfile.lock line 4: spec line is not valid` |
| NFR-087 stability | Test | verified | The full suite passed in a clean clone |

Not verifiable: a GitHub-mode scan, as the session proxy refuses GitHub API repo reads.
