---
title: "Domain Glossary - licence-sbom"
summary: "Definitions of domain terms used within this feature."
status: "active"
version: "0.12.0"
---
# Domain Glossary - licence-sbom

**Feature:** 0000011-licence-sbom
**Version:** 0.12.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| SPDX expression | A licence string that joins SPDX ids with AND, OR, WITH, and brackets | licence expression | scanner |
| Approved list | The licence ids that pass with no finding | allowlist | scanner |
| Review list | Weak copyleft ids, such as LGPL and MPL, that add 10 points | weak copyleft | scanner |
| Tier | The verdict for an expression: approved, review, or other | none | scanner |
| SBOM | A software bill of materials, an inventory of each component | bill of materials | scanner |
| purl | A package URL, such as `pkg:npm/%40scope/name@1.0.0` | package URL | scanner |
