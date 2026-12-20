---
title: "GitHub Actions"
summary: "The workflow files the scanner reads, how it names each action, and which checks run."
---
# GitHub Actions

The GitHub Actions adapter reads each `.yml` or `.yaml` file in the root `.github/workflows/` folder. [ADR-0040](adr/0040-actions-adapter.md) records the design.

## Records

- Each `uses:` line that names an action gives one record. The record takes the action's `owner/repo` name in lowercase, such as `actions/checkout`.
- A reusable workflow, such as `octo-org/shared/.github/workflows/build.yml@main`, takes the name `octo-org/shared`.
- Local actions (`./path`) and Docker images (`docker://`) give no record.
- A commit pin takes the tag in its comment as the version, as in `@{commit} # v4.1.1`.
- The scan reads the action repo's tags from `github.com` with no token ([ADR-0051](adr/0051-action-commit-tags.md)). A pin with no comment takes the highest version tag on its commit.
- A comment that no tag on the commit carries gives way to that tag. The workflow entry note counts both cases.
- If the read fails, or no version tag sits on the commit, the version stays. The note names a failed read.
- A tag or branch pin takes the ref as the version.
- Every action counts as direct.
- If a `uses:` line has no `@ref`, the scanner skips the workflow file.

Composite `action.yml` files in other folders stay unread.

## Checks

These checks and outputs serve actions:

- `known-vulnerability`, with OSV ecosystem `GitHub Actions`. OSV answers this ecosystem by name only. The check keeps each advisory whose range holds the version.
- `integrity-missing`, which warns at 20 points on a tag or branch pin. A tag can move to other code, so the pin trusts the action owner. A commit pin gets an `info` finding.
- `licence` and `maintenance-health`, which read the deps.dev project record of the action repo. The licence comes from the default branch, not the pinned version. An archived repo or a low Scorecard warns ([ADR-0067](adr/0067-actions-registry-checks.md)).
- A `pkg:githubactions` component in the SBOM, such as `pkg:githubactions/actions/checkout@v4`.

A major tag such as `v44` compares as `44.0.0`. An advisory fixed in a later `44` release still applies to it. A commit pin with no version tag matches no advisory.

These checks serve npm only:

- registry
- reputation
- source

An action name with a `.` or `..` part gets no deps.dev read ([ADR-0091](adr/0091-security-hardening.md)).
