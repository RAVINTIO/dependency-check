# ADR-0108: Campaign fingerprints

**Status:** Accepted
**Date:** 2026-12-31
**Decided by:** agent

## Context

North-star item 7 asks the scanner to block a package that shares a known campaign fingerprint on day 0. A campaign publishes many packages from one account. Each copy changes the package name, the file name, and the redirect host. The code around them stays the same.

## Options

1. Hash each code file's token shape, with string and number literals masked. Block a young npm package when a shape matches a seeded campaign list.
2. Block a list of hosts. Each copy uses a new host, so the list never catches the next copy.
3. Block a list of npm accounts. A campaign opens a new account in minutes.

## Decision

Option 1. The shape is the sha256 of the token sequence from `js-fold.mjs`, with each string, template, and number token replaced by one marker. Comments and white space drop out. A shape needs at least 30 tokens, so a trivial file never matches. The scanner reads the tarball of a package under 30 days old and blocks a match at 100 points. The seed list `campaigns.json` records each shape with its campaign name and the sample it came from.

## Consequences

- `summariseTar` returns the files whose shape is in the list.
- The identity check reads the tarball of every young npm package, not only single-maintainer ones.
- A campaign that rewrites its code gives a new shape. The list grows by hand from live samples.
- The benchmark adds a `campaign` rule with one malicious copy and one benign file of the same size.

## Results

- The seed list holds 3 live shapes of the `stonebrook-amber` account and the 2 shapes of corpus samples m01 and m02.
- A live sweep matched all 50 packages of the account. The first 2 seeds alone matched 41.
- 20 popular packages with 4522 files gave 0 matches.
