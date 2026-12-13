---
title: "Requirement: REQ-083 - PHP checks"
summary: "PHP packages get Packagist advisories and pkg:composer SBOM entries."
status: "active"
version: "0.22.0"
---
# Requirement: REQ-083 - PHP checks

**Feature:** 0000040-php
**Source:** US-079
**Priority:** must-have

## User Story

As a repo owner, I see Packagist advisories and `pkg:composer` SBOM entries for PHP packages.

## Functional Requirements
- The OSV query names ecosystem `Packagist` for a PHP record.
- The fix check reads a `v`-prefixed version without the `v`.
- The SBOM writes `pkg:composer` URLs with the vendor as the namespace.

## Acceptance Criteria
- [ ] AC-1: Ecosystem
  - Given a PHP record
  - When the OSV query builds
  - Then it names ecosystem `Packagist`
- [ ] AC-2: Served
  - Given the known-vulnerability check
  - When its ecosystems list reads
  - Then it names `composer`
- [ ] AC-3: SBOM
  - Given a record named `vendor/name`
  - When the SBOM writes
  - Then its URL reads `pkg:composer/vendor/name`

## Dependencies
- REQ-082 for the records.
