---
title: "Acceptance Evidence - 0000036-python"
summary: "Checks, security findings, and execution evidence for the Python row."
---
# Acceptance Evidence - 0000036-python

## Checks

- Clean-clone `npm test`: 1332 passed, 0 failed. The baseline check found no new failures.
- Full suite after the P3 fixes: 1332 passed, 0 failed.
- No lint or typecheck step exists. Archetype gates: none installed.
- `docs-check ship`: ok. `consistency-check`: clean.
- Self-corrections: 1. TOML error reasons quoted key text from the lockfile.

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-073 | `toml-subset.test.mjs`, `python-lock.test.mjs` uv and Poetry cases |
| REQ-074 | `python-lock.test.mjs` Pipfile.lock and requirements.txt cases |
| REQ-075 | `pypi-checks.test.mjs` AC-1 to AC-3 |

## Security

No critical or high finding. Overall risk: low. A P3 fix closed S-003.

## Execution

- uv sample: 101 packages, 24 direct, exit 1 on 2 critical advisories.
- Poetry sample with `pyproject.toml`: 77 packages, exit 0.
- Pipfile sample: 86 packages, 78 dev, with a note for the missing `Pipfile`.
- `requests` 2.19.0 in a requirements file: 5 PyPI advisories. The SBOM holds `pkg:pypi` URLs.
- A multi-line TOML string: exit 4 with the line number.
- Not verifiable: a GitHub-mode scan, as the session proxy refuses GitHub API repo reads.

## Docs edit pass

10 docs changed with over 30 added lines. A subagent ran the pass in 1 cycle with 1 edit. `prose-check` exit 0.
