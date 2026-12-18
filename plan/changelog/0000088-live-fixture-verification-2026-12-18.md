# Changelog (0000088-live-fixture-verification, 18 Dec 2026)

**Feature:** Live fixture verification
**Version:** 0.68.0
**PR:** [#79](https://github.com/RAVINTIO/dependency-check/pull/79). The north-star skill sets the link in its post-merge commit

## What changed

- A new recorder, `src/scanner/test/fixtures/live/record-go.mjs`, reads live deps.dev Go package and project bodies. It keeps only the fields the Go client reads.
- The committed fixture holds three modules: cobra, uuid, and testify, with the record time and source URLs.
- A new test replays the fixture through the real Go stats client and reputation check, offline.
- ADR-0084 records the design and the Swift reason.

## Why

Goal item 1 of the north star asks for live Go and Swift reputation reads that become recorded fixture tests.

## Deviations

- Swift closes with a recorded reason. `api.github.com` answers 403 from this session, so no live Swift read could run.

## Validation results

- Clean-clone `npm test`: 1580 passed, 0 failed.
- The recorder ran live and wrote a 4583-byte fixture. A failed read left the fixture unchanged.
- Security review: overall low, with no critical or high finding.

## Skipped phases

None
