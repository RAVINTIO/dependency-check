---
title: "Domain Glossary - dotnet"
summary: "Definitions of domain terms used within this feature."
status: "active"
version: "0.23.0"
---
# Domain Glossary - dotnet

**Feature:** 0000041-dotnet
**Version:** 0.23.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| .NET package | A NuGet package with a name and a resolved version in `packages.lock.json` | package | scanner |
| Target framework | A key such as `net8.0` that groups the packages one build uses | framework | scanner |
| Project entry | A `Project` type entry that names another project in the repo | project reference | scanner |
