---
title: "PHP packages"
summary: "The PHP lockfile the scanner reads, how each package gets its flags and licence, and which checks run."
---
# PHP packages

The Packagist adapter reads each `composer.lock` file, with the `composer.json` file beside it. [ADR-0034](adr/0034-php-adapter.md) records the design. CI checks the JSDoc types of this code with strict `tsc` ([ADR-0097](adr/0097-strict-jsdoc-type-check.md)).

## Records

- Each entry in `packages` gives one runtime record.
- Each entry in `packages-dev` gives one dev record.
- Each package that `composer.json` names under `require` or `require-dev` counts as direct. Platform names such as `php` and `ext-ctype` are not packages.
- If `composer.json` is missing or unreadable, no package counts as direct. The lockfile entry gives a note.
- The `license` list becomes one licence, such as `MIT OR Apache-2.0`.
- Invalid JSON, or an entry with no name or version, makes the lockfile unread.

## Checks

These checks and outputs serve PHP packages:

- `known-vulnerability`, with OSV ecosystem `Packagist`. The fix check reads `v7.1.0` as `7.1.0`.
- `integrity-missing`, which warns on every package with a dist URL. Composer records at most a SHA-1 digest, and the parser keeps no hash. A package with only a git source gets an `info` finding.
- A `pkg:composer` component in the SBOM, with the vendor as its namespace and its licence.
- `licence`, from the lockfile licence, and `maintenance-health`, from the Packagist metadata. An abandoned package warns ([ADR-0057](adr/0057-php-registry-checks.md)).
- `registry-identity`, which blocks a Packagist entry whose dist URL differs from Packagist. Only an entry whose `notification-url` names packagist.org counts. Others get an `info` finding.
- `reputation`, which reads the daily downloads and dependents of a package that Packagist created in the last 365 days ([ADR-0071](adr/0071-packagist-nuget-reputation.md)).

The source checks serve npm only.
