---
title: "Domain Glossary - pnpm-yarn-berry"
summary: "Definitions of domain terms used within this feature."
status: "active"
version: "0.16.0"
---
# Domain Glossary - pnpm-yarn-berry

**Feature:** 0000052-pnpm-yarn-berry
**Version:** 0.16.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| YAML subset | The YAML forms the reader accepts: block maps and lists, one-line flow nodes, and quoted or plain scalars | none | scanner |
| Importer | One workspace folder in a `pnpm-lock.yaml`, with its dependency maps | workspace | scanner |
| Peer suffix | The part of a pnpm key or version that names resolved peers, such as `(react@18.0.0)` or `_react@18.0.0` | none | scanner |
| Env document | The first document of a pnpm 9 lockfile, which pins pnpm and its config dependencies | env lockfile | scanner |
| Yarn 2+ lockfile | A `yarn.lock` with a `__metadata:` block, from Yarn 2 or later | Berry lockfile | scanner |
| Descriptor | One `name@range` part of a Yarn entry key | specifier | scanner |
| Resolution | The Yarn 2+ `name@protocol:reference` value that names the installed package | none | scanner |
| Yarn checksum | The Yarn 2+ hash of Yarn's zip archive, which no npm check can compare | checksum | scanner |
