---
title: "Verification Report - 0000058-ruby-registry-checks"
summary: "Acceptance criteria checked by a local CLI scan against the live RubyGems and OSV APIs."
---
# Verification Report - 0000058-ruby-registry-checks

## Setup

The agent wrote a scratch repo with a `Gemfile.lock` of four `rubygems.org` gems. The scan ran the CLI with `--no-source-diff` against the live `rubygems.org`, `api.deps.dev`, and `api.osv.dev`, with no token.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-123 AC-1 licence | CLI scan | verified | `rails` 7.1.0 and `mysql2` 0.5.5 (`MIT`) gave no licence finding. `sidekiq` 7.0.0 gave the weak copyleft review warn |
| REQ-123 AC-2 yanked | CLI scan | verified | `rest-client` 1.6.13 gave `maintenance-health: version yanked or removed from RubyGems` |
| REQ-123 AC-3 failed read | Test | verified | A failed fetch gave no licence finding and one maintenance info finding |
| NFR-131 reads | Test | verified | Two runs on one version made one RubyGems call |
| NFR-132 stability | Test | verified | The full suite passed in a clean clone |

Not verifiable: a live failed RubyGems read, as the agent cannot make `rubygems.org` fail on demand. The test covers it.
