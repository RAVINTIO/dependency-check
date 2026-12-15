---
title: "Verification Report - 0000059-php-registry-checks"
summary: "Acceptance criteria checked by a local CLI scan against the live Packagist, deps.dev, and OSV APIs."
---
# Verification Report - 0000059-php-registry-checks

## Setup

The agent wrote a scratch repo with a `composer.lock` of three packages with GitHub dist URLs. The scan ran the CLI with `--no-source-diff` against the live `repo.packagist.org`, `api.deps.dev`, and `api.osv.dev`, with no token.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-124 AC-1 licence | CLI scan and test | verified | `psr/log` (`MIT`) gave no licence finding. `phpmailer/phpmailer` (`LGPL-2.1-only`) gave the weak copyleft review warn. The test saw no request for a licence |
| REQ-124 AC-2 abandoned | CLI scan | verified | `swiftmailer/swiftmailer` gave `package abandoned on Packagist` and `source repo archived on GitHub` |
| REQ-124 AC-3 failed read | Test | verified | A failed fetch gave one maintenance info finding |
| NFR-133 reads | Test | verified | Two runs on one package made one Packagist call, and licences made none |
| NFR-134 stability | Test | verified | The full suite passed in a clean clone |

Not verifiable: a live failed Packagist read, as the agent cannot make `repo.packagist.org` fail on demand. The test covers it.
