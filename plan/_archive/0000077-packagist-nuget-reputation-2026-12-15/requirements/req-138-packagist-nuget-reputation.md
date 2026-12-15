---
title: "Requirement: REQ-138 - PHP and .NET reputation"
summary: "Check Composer and NuGet packages against their registries, and weigh Packagist reputation."
status: "active"
version: "0.57.0"
---
# Requirement: REQ-138 - PHP and .NET reputation

**Feature:** 0000077-packagist-nuget-reputation
**Source:** US-134
**Priority:** must-have

## User Story

As a PHP or .NET project owner, I see a block on a forged entry and a warn on a suspicious young Packagist package.

## Functional Requirements
- A Packagist client reads dist URLs and download data.
- A NuGet client reads catalog hashes.
- The registry identity check compares Packagist dist URLs and NuGet hashes.
- The reputation check weighs young Packagist packages by their downloads and dependents.

## Acceptance Criteria
- [ ] AC-1: Registry identity
  - Given a Packagist record whose `composer.lock` dist URL differs from Packagist
  - When the registry identity check runs
  - Then it blocks
  - And a NuGet record whose `contentHash` differs from the catalog `packageHash` blocks too
- [ ] AC-2: Packagist reputation
  - Given a Packagist package created 60 days ago with over half its 30-day downloads in the last 7 days
  - When the reputation check runs
  - Then it warns on a download spike
- [ ] AC-3: Failed read
  - Given a registry read that fails
  - When the registry identity check runs
  - Then it gives an `info` finding
  - And a Composer entry from a private repo gets no request

## Dependencies
- None.
