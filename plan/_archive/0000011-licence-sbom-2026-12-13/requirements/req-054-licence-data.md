---
title: "Requirement: REQ-054 - licence data"
summary: "Parse SPDX licence expressions, keep each package's licence and hash, and add both to the report."
status: "active"
version: "0.12.0"
---
# Requirement: REQ-054 - licence data

**Feature:** 0000011-licence-sbom
**Source:** US-049
**Priority:** must-have

## User Story

As a repo owner, I see each package's licence and hash in the report.

## Functional Requirements
- `parseLicence(text)` reads an SPDX expression with AND, OR, WITH, and brackets. It returns a tree, or null if the text does not parse.
- `licenceTier(tree, extra)` returns `approved`, `review`, or `other`. OR takes the best branch, and AND takes the worst part.
- A trailing `+`, an `-only` or `-or-later` suffix, and letter case do not change the tier.
- The lockfile parser keeps an entry's `license` string if it is printable and 256 characters at most, else null.
- The registry slim cache keeps a version's licence from a string or a legacy `{ type }` object, under the same limits.
- Each report package entry holds `license` and `integrity`, each a string or null.

## Acceptance Criteria
- [ ] AC-1: Expressions
  - Given `(MIT OR GPL-3.0-only)`, `Apache-2.0 AND LGPL-3.0-or-later`, and `GPL-2.0+ WITH Classpath-exception-2.0`
  - When the tier runs
  - Then it returns `approved`, `review`, and `other`
- [ ] AC-2: Bad text
  - Given `MIT OR`, `(MIT`, and `MIT AND AND ISC`
  - When the parser runs
  - Then it returns null for each
- [ ] AC-3: Report fields
  - Given a lockfile entry with a licence and a hash
  - When the scan runs
  - Then its report entry holds both

## Dependencies
- None.
