---
title: "Verification Report - 0000085-vex-output"
summary: "Acceptance criteria checked by a live npm scan, the CycloneDX 1.5 schema, and the test suite."
---
# Verification Report - 0000085-vex-output

## Setup

The agent scanned a scratch `package-lock.json` with `lodash` 4.17.15 against live services with no token. It checked the VEX file against the CycloneDX 1.5 JSON schema from `@cyclonedx/cyclonedx-library` 6 with Ajv 8, in a scratch folder outside the repo.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-147 AC-1 vulnerabilities | CLI scan, schema, and test | verified | The scan printed a `VEX:` path. The file held 1 component and 5 vulnerabilities, each with an `affects` ref to `pkg:npm/lodash@4.17.15`. The schema check passed |
| REQ-147 AC-2 states and responses | CLI scan, schema, and test | verified | Each live advisory read `in_triage` with response `update` and its upgrade advice. A built KEV and malware case read `exploitable` and `can_not_fix`, and passed the schema |
| REQ-147 AC-3 opt out and failure | Test | verified | `--no-vex` wrote no file. A failed write exited 2 with `VEX write failed` |
| NFR-175 one entry per advisory | Test | verified | One advisory on two packages gave one vulnerability with two refs |
| NFR-176 stability | Clean-clone suite | verified | 1563 passed, 0 failed |

Not verifiable: none.
