---
title: "Verification Report - 0000117-redirect-literal-url"
summary: "Each acceptance criterion checked by unit tests, the live studies, and live check runs."
---
# Verification Report - 0000117-redirect-literal-url

## Setup

The agent ran the unit tests, the mutation tool, the sibling study, the package gate study, and the real check on three packages.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-180 AC-1: rule | Unit tests | verified | Quoted targets, declared names, member targets, namespace URLs, the 50-name cap, and `exports` shapes |
| REQ-180 AC-2: live | Live studies | verified | 0 of 829 young packages match. 46 of 46 siblings match |
| NFR-225: precision | Live study and check | verified | `@temenosjs/better-auth` and `@plugmatica/ui-kit` give no block |
| NFR-226: recall | Live study | verified | The 9 oldest siblings match through the declared-name rule |

## Deviation

The first sibling run with the quoted-target rule matched 37 of 46. The 9 oldest pass the URL through a `const`. The row added the declared-name rule.
