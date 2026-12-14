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
- A commit pin takes the tag in its comment as the version, as in `@{commit} # v4.1.1`. With no tag comment, the commit is the version.
- A tag or branch pin takes the ref as the version.
- Every action counts as direct.
- If a `uses:` line has no `@ref`, the scanner skips the workflow file.

Composite `action.yml` files in other folders stay unread.

## Checks

These checks and outputs serve actions:

- `known-vulnerability`, with OSV ecosystem `GitHub Actions`. OSV answers this ecosystem by name only. The check keeps each advisory whose range holds the version.
- `integrity-missing`, which warns at 20 points on a tag or branch pin. A tag can move to other code, so the pin trusts the action owner. A commit pin gets an `info` finding.
- A `pkg:githubactions` component in the SBOM, such as `pkg:githubactions/actions/checkout@v4`.

A major tag such as `v44` compares as `44.0.0`. An advisory fixed in a later `44` release still applies to it. A commit pin with no tag comment matches no advisory.

These checks serve npm only:

- registry
- licence
- maintenance
- reputation
- source
