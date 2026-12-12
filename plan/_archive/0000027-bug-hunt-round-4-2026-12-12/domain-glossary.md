---
title: "Domain Glossary - bug-hunt-round-4"
summary: "Definitions of domain terms used within this feature."
status: "active"
version: "0.3.4"
---
# Domain Glossary - bug-hunt-round-4

**Feature:** 0000027-bug-hunt-round-4
**Version:** 0.3.4

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Report stem | The shared file name of a JSON and Markdown report pair, without the extension | none | scanner |
| Exclusive create | A file open that fails if the path exists, links included | `wx` flag, `O_EXCL` | scanner |
| EPIPE | The error a write gets when the reader of a pipe has closed it | broken pipe | scanner |
