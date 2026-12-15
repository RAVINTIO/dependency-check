---
title: "Acceptance Evidence - 0000058-ruby-registry-checks"
summary: "Checks, security findings, and execution evidence for the Ruby registry checks row."
---
# Acceptance Evidence - 0000058-ruby-registry-checks

## Checks

- Clean-clone `npm test`: 1483 passed, 0 failed. The baseline check found no new failures.
- No lint or typecheck step exists. Archetype gates: none installed.
- `docs-check ship`: ok. `consistency-check`: clean.
- Self-corrections: 0.

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-123 | `ruby-registry.test.mjs` REQ-123 cases, `ecosystems.test.mjs` check lists |

## Security

No critical or high finding. Four low findings carry mitigations. Overall risk: low.

## Execution

- A `Gemfile.lock` scan against live RubyGems: yanked `rest-client` 1.6.13 gave the yanked warn, and `sidekiq` 7.0.0 gave the weak copyleft warn. `rails` gave no licence finding.
- Not verifiable: a live failed RubyGems read. A test covers it.

## Docs edit pass

The changed docs added 54 lines, so a subagent ran the pass. It took 1 cycle with 3 edits, in ADR-0056 and `maintenance-checks.md`. `prose-check` exit 0.
