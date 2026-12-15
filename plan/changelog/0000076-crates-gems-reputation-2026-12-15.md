# Changelog (0000076-crates-gems-reputation, 15 Dec 2026)

**Feature:** Rust and Ruby reputation
**Version:** 0.56.0
**PR:** [#64](https://github.com/RAVINTIO/dependency-check/pull/64). The north-star skill sets the link in its post-merge commit

## What changed

- `registry-identity` blocks a crate whose `Cargo.lock` checksum differs from the crates.io index.
- `registry-identity` blocks a gem whose `CHECKSUMS` hash differs from the RubyGems versions API.
- `reputation` applies the npm spike and unused rules to crates created in the last 365 days, from crates.io downloads and dependents.
- A new `registry-data.mjs` module holds one client per registry. Later reputation rows add clients to it.
- ADR-0070 records the design.

## Why

A forged crate or gem hash passed unnoticed, and crates had no reputation check.

## Deviations

- RubyGems gets no reputation check. It serves total downloads only, so no rule has input. ADR-0064 allows a row to close a source with a recorded reason.

## Validation results

- Clean-clone `npm test`: 1527 passed, 0 failed.
- Live scans blocked a forged `ryu` hash and a forged `rake` hash. Real hashes passed.
- Security review: overall low, with no critical or high finding.

## Skipped phases

None
