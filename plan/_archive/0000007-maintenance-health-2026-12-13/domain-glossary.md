---
title: "Domain Glossary - maintenance-health"
summary: "Definitions of domain terms used within this feature."
status: "active"
version: "0.8.0"
---
# Domain Glossary - maintenance-health

**Feature:** 0000007-maintenance-health
**Version:** 0.8.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Scorecard | The OpenSSF score of a repo's security practices, from 0 to 10, with one score per check | OpenSSF Scorecard | scanner |
| Archived repo | A GitHub repo that its owner made read-only, as the Scorecard `Maintained` reason reports | read-only repo | scanner |
| Idle repo | A repo with no commit or issue activity in the 90 days before its Scorecard date | inactive repo | scanner |
| Deprecated version | An npm version whose publisher set a `deprecated` message | deprecation | scanner |
| Bus factor | The count of npm maintainers who can publish the package | maintainer count | scanner |
