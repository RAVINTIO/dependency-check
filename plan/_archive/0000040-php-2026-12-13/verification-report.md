---
title: "Verification Report - 0000040-php"
summary: "Acceptance criteria checked by scanning real Composer lockfiles."
---
# Verification Report - 0000040-php

## Setup

The agent copied the `symfony/demo` `composer.lock` and `composer.json` into a scratch folder. It also copied the `composer/composer` `composer.lock` alone, and wrote a lockfile that is not valid JSON. It ran `dependency-check scan --path {dir}` with no token.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| AC-1 records | CLI run | verified | symfony/demo: 154 records, 53 of them dev |
| AC-2 flags and licences | CLI run | verified | symfony/demo: 47 direct. composer/composer: 0 direct, with a note naming `composer.json` |
| AC-3 PHP checks | CLI run | verified | symfony/demo: 4 packages with Packagist advisories. The SBOM lists `pkg:composer` URLs with licences |
| NFR-090 fail closed | CLI run | verified | Exit 4 on the lockfile that is not JSON |
| NFR-089 stability | Test | verified | The full suite passed in a clean clone |

Not verifiable: a GitHub-mode scan, as the session proxy refuses GitHub API repo reads.
