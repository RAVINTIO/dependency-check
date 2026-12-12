---
title: "Domain Glossary - name-traps"
summary: "Definitions of domain terms used within this feature."
status: "active"
version: "0.5.0"
---
# Domain Glossary - name-traps

**Feature:** 0000005-name-traps
**Version:** 0.5.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Typosquatting | Publishing a package under a name close to a popular one, so a mistyped install gets it | typo trap | scanner |
| Dependency confusion | Publishing a private name on the public registry, so a wrong registry setting installs it | namespace confusion | scanner |
| Popular names | The npm-high-impact list of packages ranked by downloads and dependents | top names | scanner |
| One edit | One insert, delete, change, or swap of two neighbouring characters | edit distance 1 | scanner |
| Public twin | A package on the public registry with the same name as a private-host entry | none | scanner |
| Mirror | A private host that serves copies of public packages with the same hashes | proxy registry | scanner |
