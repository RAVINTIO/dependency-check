---
title: "Security Report - 0000067-sbt-resolver"
summary: "Security review of the --sbt resolver."
---
# Security Report - 0000067-sbt-resolver

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|------------|
| S-001 | sbt runs build code and plugins from the scanned repo | `src/scanner/lib/sbt-classpath.mjs:79` | Medium | sbt runs only with `--sbt`. `docs/scala-packages.md` warns to pass it only for trusted repos |
| S-002 | A crafted path or folder name injects a shell command | `src/scanner/lib/sbt-classpath.mjs:81` | Low | `execFile` runs with fixed arguments and no shell. The folder goes in as `cwd` only |
| S-003 | sbt output exhausts memory | `src/scanner/lib/sbt-classpath.mjs:16` | Low | `maxBuffer` caps the output at 16 MiB. A larger output fails the run with a skip |
| S-004 | Crafted output gives a false record name | `src/scanner/lib/sbt-classpath.mjs:22` | Low | The pattern takes only letters, digits, dots, underscores, and hyphens in each part |

## Risk register cross-check

- R-172: mitigated by the opt-in option and the doc warning, as S-001 records.
- R-173: mitigated by the 600-second timeout.
- R-174: open by design. The doc names the layout the parser reads.

## Overall

Overall risk: medium, from S-001, which matches the accepted `--maven` risk of ADR-0037. No critical or high finding.
