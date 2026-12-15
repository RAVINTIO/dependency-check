---
title: "Requirement: REQ-124 - PHP checks"
summary: "The licence check judges composer.lock licences, and the maintenance check reads Packagist."
status: "active"
version: "0.44.0"
---
# Requirement: REQ-124 - PHP checks

**Feature:** 0000059-php-registry-checks
**Source:** US-120
**Priority:** must-have

## User Story

As a PHP project owner, I see licence and maintenance findings for PHP packages.

## Functional Requirements
- The licence check judges the `composer.lock` licence of each PHP package with no request.
- A Packagist client reads each package once per scan.
- The maintenance check warns on an abandoned package and reads Scorecard for a GitHub source repo.

## Acceptance Criteria
- [ ] AC-1: Licence
  - Given a PHP package whose lockfile record holds a licence
  - When the licence check runs
  - Then it judges that licence and makes no request
- [ ] AC-2: Abandoned
  - Given a package that Packagist marks abandoned
  - When the maintenance check runs
  - Then it gives a warn with the reason "package abandoned on Packagist"
- [ ] AC-3: Failed read
  - Given a Packagist read that fails
  - When the maintenance check runs
  - Then it gives an info finding

## Dependencies
- None.
