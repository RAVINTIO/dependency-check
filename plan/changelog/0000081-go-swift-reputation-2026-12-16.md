# Changelog (0000081-go-swift-reputation, 16 Dec 2026)

**Feature:** Go and Swift reputation
**Version:** 0.61.0
**PR:** [#70](https://github.com/RAVINTIO/dependency-check/pull/70). The north-star skill sets the link in its post-merge commit

## What changed

- `reputation` gains a no-stars rule. It warns at 5 points on a package 90 days old or less whose repo has 0 stars and 0 forks. It applies only with no download or dependents data.
- A Go stats client reads publish times from deps.dev. A young module on `github.com` also reads its repo stars and forks from deps.dev.
- A Swift stats client reads the creation time, stars, and forks of each GitHub repo, with the scan token when set.
- Go and Swift join the reputation check. ADR-0076 records the design.

## Why

Go and Swift packages had no reputation check, as no allowed host serves their downloads or dependents. Goal item 2 of the north star asks for one.

## Deviations

- The roadmap row named the Go module proxy. Go reads deps.dev, which serves the same times in one cached call (ADR-0076).

## Validation results

- Clean-clone `npm test`: 1543 passed, 0 failed.
- A live scan of `gorilla/mux` gave no reputation finding. A live deps.dev read gave 21832 stars for its repo.
- Security review: overall low, with no critical or high finding.

## Skipped phases

None
