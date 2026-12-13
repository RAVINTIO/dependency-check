---
title: "Domain Glossary - ecosystem-adapters"
summary: "Definitions of domain terms used within this feature."
status: "active"
version: "0.14.0"
---
# Domain Glossary - ecosystem-adapters

**Feature:** 0000034-ecosystem-adapters
**Version:** 0.14.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Ecosystem | A package registry and its lockfile formats, such as npm | package manager | scanner |
| Adapter | The module that names an ecosystem's lockfiles and parses them | ecosystem adapter | scanner |
| Lockfile entry | One lockfile in a repo report, with its path, ecosystem, and status | lockfiles item | scanner |
| Workspace folder | A `packages` key with no `node_modules` segment, other than the root key | workspace | scanner |
| Unread lockfile | A found lockfile that the scan could not fetch, read, or parse, or did not reach | skipped lockfile | scanner |
| Tree | The recursive list of file paths on a branch that GitHub serves | git tree | scanner |
