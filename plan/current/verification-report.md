---
title: "Verification Report - 0000093-young-npm-malware-block"
summary: "Each acceptance criterion checked by running the scanner against the live npm registry."
---
# Verification Report - 0000093-young-npm-malware-block

## Setup

The agent wrote a `package-lock.json` in the scratchpad that pins `@itsliam/cielle@1.0.1`, with its live tarball URL and integrity. It ran `dependency-check scan --path` on it. It also ran the rule against live packuments with a shifted scan time. Nothing needed teardown.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-154 AC-1: all conditions hold | CLI run against the live registry | verified | `@itsliam/cielle@1.0.1`, 2 days old, gave `registry-identity block 80` with the young malware reason. Exit 1. Rule at `src/scanner/lib/checks/registry-identity.mjs:264` |
| REQ-154 AC-2: one condition fails | Live packument of `stonebrook-amber`, with the scan time 3 days after publish, and the unit run of each failed condition | verified | `stonebrook-amber` has no install script and got no young malware block. The unit run covered each of the 5 conditions |
| REQ-154 AC-3: corpus and study | Live `audit.mjs`, a shifted run for `@jetavie404/baileys`, and live `young-study.mjs` | verified | `@ntzckofficial/baileys` and `@itsliam/cielle` block. `@jetavie404/baileys` 2.0.12 is 7.4 days old and warns. With the scan time 3 days after publish it blocks. The study printed 17 of 412, 1 with a `MAL-` record |
