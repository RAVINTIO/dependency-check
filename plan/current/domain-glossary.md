---
title: "Domain Glossary - exploit-priority"
summary: "Definitions of domain terms used within this feature."
status: "active"
version: "0.2.0"
---
# Domain Glossary - exploit-priority

**Feature:** 0000003-exploit-priority
**Version:** 0.3.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| EPSS score | The FIRST Exploit Prediction Scoring System probability, from 0 to 1, that a CVE sees exploitation in the next 30 days | EPSS | scanner |
| EPSS percentile | The share of scored CVEs with a lower EPSS score | none | scanner |
| KEV | The CISA Known Exploited Vulnerabilities catalogue | known exploited | scanner |
| Exploit data | The EPSS scores and KEV listings for a repo's advisory CVEs | none | scanner |
| Breaking fix | A fix version with a higher major version, or a higher minor under major 0 | breaking upgrade | scanner |
| CVE id | An id that matches `^CVE-\d{4}-\d{4,}$` | CVE | scanner |
