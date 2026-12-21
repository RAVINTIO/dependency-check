# ADR-0095: CI hardening from the code audit

**Status:** Accepted
**Date:** 2026-12-20
**Decided by:** agent

## Context

The CI audit for goal item 3 found two gaps. One step put `${{ github.base_ref }}` straight into a shell script. No Dependabot file existed, so the SHA-pinned actions got no update proposals.

## Options

1. Fix both gaps, and add a test that guards them.
2. Fix both gaps with no test.
3. Also pin Node in `pack-tests`, add CODEOWNERS, and add a `files` allowlist.

## Decision

Option 1. Each `run:` script now reads inputs from `env`. `.github/dependabot.yml` asks for weekly `github-actions` updates. `workflow-safety.test.mjs` fails if a `run:` script holds `${{ }}` again, or if the Dependabot file goes missing.

The agent rejected option 3 item by item:

- `pack-tests` runs on the runner's own Node on purpose (ADR-0024).
- CODEOWNERS needs owner handles, and only the human can name them.
- The package is private, so a `files` allowlist protects nothing.

## Consequences

- Dependabot opens action update PRs, which run the normal pipeline.
- npm needs no Dependabot entry while ADR-0002 stands.

## Revision

Row 0000107 adds `.github/CODEOWNERS` with `* @martinjmayer`, the owner the human named. It also applies the Dependabot bumps to `actions/checkout` v7.0.1 and `actions/setup-node` v7.2.0, each pinned to its tag commit.
