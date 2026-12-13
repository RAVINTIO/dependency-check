---
title: "PHP packages"
summary: "The PHP lockfile the scanner reads, how each package gets its flags and licence, and which checks run."
---
# PHP packages

The Packagist adapter reads each `composer.lock` file, with the `composer.json` file beside it. [ADR-0034](adr/0034-php-adapter.md) records the design.

## Records

- Each entry in `packages` gives one runtime record.
- Each entry in `packages-dev` gives one dev record.
- Each package that `composer.json` names under `require` or `require-dev` counts as direct. Platform names such as `php` and `ext-ctype` are not packages.
- With no `composer.json`, no package counts as direct, and the lockfile entry says why.
- The `license` list becomes one licence, such as `MIT OR Apache-2.0`.
- A file that is not Composer JSON makes the lockfile unread.

## Checks

These checks and outputs serve PHP packages:

- `known-vulnerability`, with OSV ecosystem `Packagist`. The fix check reads `v7.1.0` as `7.1.0`.
- `integrity-missing`, which warns on every registry package. Composer records only an SHA-1 digest, often empty, and the scan counts SHA-256 or stronger. A git package gets an `info` finding.
- A `pkg:composer` component in the SBOM, with the vendor as its namespace and its licence.

The registry, licence, maintenance, reputation, and source checks serve npm only.
