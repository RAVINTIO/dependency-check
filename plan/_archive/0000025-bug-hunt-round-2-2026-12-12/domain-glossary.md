---
title: "Domain Glossary - bug-hunt-round-2"
summary: "Definitions of domain terms used within this feature."
status: "active"
version: "0.3.2"
---
# Domain Glossary - bug-hunt-round-2

**Feature:** 0000025-bug-hunt-round-2
**Version:** 0.3.1

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Secondary rate limit | A GitHub 403 or 429 that carries `retry-after` | abuse limit | scanner |
| Failure body | The body of a response with a non-ok status | none | scanner |
| Withdrawn record | An OSV advisory that answers 404 | none | scanner |
| Run-wide failure | A feed error that every later call in the run returns | none | scanner |
