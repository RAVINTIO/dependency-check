---
title: "Domain Glossary - python"
summary: "Definitions of domain terms used within this feature."
status: "active"
version: "0.18.0"
---
# Domain Glossary - python

**Feature:** 0000036-python
**Version:** 0.18.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Normal name | A PyPI name in lower case, with each run of `-`, `_`, or `.` turned into one `-` (PEP 503) | canonical name | scanner |
| Workspace member | A `uv.lock` package with an `editable` or `virtual` source, which the repo itself builds | project | scanner |
| Pinned line | A `requirements.txt` line that names one exact version with `==` or `===` | none | scanner |
