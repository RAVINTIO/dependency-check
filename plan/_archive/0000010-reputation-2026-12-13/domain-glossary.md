---
title: "Domain Glossary - reputation"
summary: "Definitions of domain terms used within this feature."
status: "active"
version: "0.11.0"
---
# Domain Glossary - reputation

**Feature:** 0000010-reputation
**Version:** 0.11.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Package age | The days between the packument `time.created` date and the scan | age | scanner |
| Young package | A package created in the last 365 days | none | scanner |
| Dependents | The count of packages on npm that depend on this package, as the search endpoint reports it | dependent count | scanner |
| Download spike | Weekly downloads over half the monthly count | spike | scanner |
| Unused popularity | 10,000 or more weekly downloads with 0 dependents | fake popularity | scanner |
