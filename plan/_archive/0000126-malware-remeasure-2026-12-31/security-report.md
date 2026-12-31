# Security Report - 0000126-malware-remeasure

| Finding | Location | Severity | Mitigation |
|---------|----------|----------|------------|
| The study downloads live, possibly malicious archives | `src/scanner/test/fixtures/corpus/malware-study.mjs` | Low | Bytes stay in memory under `MAX_TARBALL_BYTES` and `MAX_UNPACKED_BYTES`. No code runs (R-269) |
| A package name goes into a registry URL | `malware-study.mjs` `npmRecord`, `pypiRecord` | Low | Names come from the registries themselves. The URL host is fixed |
| No credentials | whole change | none | The study uses public endpoints with no token |
| No new dependency | `package.json` unchanged | none | ADR-0002 holds |

Overall risk: low. The script is a test fixture and the scanner does not ship it in its run path.

Risk register: R-267 mitigated by recording the one raw hit, which the gate stops. R-268 mitigated by 8 parallel reads. R-269 mitigated as above.

Top actions before production: none.
