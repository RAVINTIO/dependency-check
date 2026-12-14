---
title: "Scope - github-actions"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.28.0"
---
# Scope - github-actions

**Feature:** 0000046-github-actions
**Version:** 0.28.0

## In Scope
- `.yml` and `.yaml` files in the root `.github/workflows/` folder.
- OSV advisories, pin findings, and SBOM entries for actions.

## Out of Scope
- Local actions, Docker images, and composite `action.yml` files.
- An availability target for a local CLI.

## Deferred
- Advisory checks for a commit pin with no tag comment. They block nothing in this row.
