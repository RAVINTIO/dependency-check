---
title: "ADR 0057: PHP registry checks"
summary: "How the licence check judges composer.lock licences and the maintenance check reads Packagist."
status: "proposed"
component: "scanner"
version: "0.44.0"
---
# ADR-0057 - PHP registry checks

**Feature:** 0000059-php-registry-checks
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-15T04:18:51Z

## Context

ADR-0034 reads `composer.lock`, which holds each package licence. The licence and maintenance checks skip PHP packages. ADR-0054 set a release-data shape for both checks.

## Decision

- The licence check judges a record's own licence before it asks a release-data client. A PHP package needs no request for its licence.
- A Packagist client reads `https://repo.packagist.org/p2/{vendor}/{name}.json` once per package per scan, with no token, and caps each body at 5 MB.
- The client reads `abandoned` and `source.url` from the first version entry, which holds the current values.
- An `abandoned` value of `true` or a package name sets the withdrawn flag. The maintenance check warns with the reason "package abandoned on Packagist".
- The client skips a package whose dist or source URL names a host other than GitHub, GitLab, or Bitbucket, so private repository names stay local.

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| The Packagist `/packages/{name}.json` API | Gives the same fields with download counts, but a larger body | Rejected |
| deps.dev | Serves no Packagist system | Rejected |
| Ask Packagist for every package | Leaks the names of private packages | Rejected |

## Consequences

- PHP packages gain licence findings with no request, and maintenance findings with one Packagist read per package.
- A package with no lockfile licence gets the no-licence warn, since Composer copies any declared licence into the lockfile.
