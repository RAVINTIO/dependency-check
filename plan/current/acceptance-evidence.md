---
title: "Acceptance Evidence - 0000059-php-registry-checks"
summary: "Checks, security findings, and execution evidence for the PHP registry checks row."
---
# Acceptance Evidence - 0000059-php-registry-checks

## Checks

- Clean-clone `npm test`: 1487 passed, 0 failed. The baseline check found no new failures.
- No lint or typecheck step exists. Archetype gates: none installed.
- `docs-check ship`: ok. `consistency-check`: clean.
- Self-corrections: 0. One deviation: a PHP package with no lockfile licence gets the no-licence warn. The design and ADR-0057 now say so.

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-124 | `php-registry.test.mjs` REQ-124 cases, `ecosystems.test.mjs` check lists |

## Security

No critical or high finding. Five low findings carry mitigations. Overall risk: low.

## Execution

- A `composer.lock` scan against live Packagist: `swiftmailer/swiftmailer` gave the abandoned and archived warns, and `phpmailer/phpmailer` gave the weak copyleft warn. `psr/log` gave no licence finding.
- Not verifiable: a live failed Packagist read. A test covers it.

## Docs edit pass

The changed docs added 53 lines, so a subagent ran the pass. It took 1 cycle with 1 edit, in ADR-0057. `prose-check` exit 0.
