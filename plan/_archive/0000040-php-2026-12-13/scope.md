---
title: "Scope - php"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.22.0"
---
# Scope - php

**Feature:** 0000040-php
**Version:** 0.22.0

## In Scope
- `composer.lock` with its `composer.json` companion.
- OSV advisories, hash findings, and SBOM entries for PHP packages.

## Out of Scope
- Platform entries such as `php` and `ext-*`, SHA-1 digests, and abandoned package detection.
- An availability target for a local CLI.

## Deferred
- Licence, maintenance, and abandoned checks for PHP. They block nothing in this row.
