---
title: "Domain Glossary - malicious-corpus-audit"
summary: "Definitions of domain terms used within this feature."
status: "active"
version: "0.69.0"
---
# Domain Glossary - malicious-corpus-audit

**Feature:** 0000089-malicious-corpus-audit
**Version:** 0.69.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Malicious corpus | A set of OSV `MAL-` records, each with a package name and one malicious version | corpus | scanner tests |
| Heuristic catch | A warn or block from any check other than `known-vulnerability` | caught | corpus audit |
| Miss | A corpus package with no heuristic catch | gap | corpus audit |
