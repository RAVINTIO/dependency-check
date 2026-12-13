---
title: "Domain Glossary - capability-diff"
summary: "Definitions of domain terms used within this feature."
status: "active"
version: "0.10.0"
---
# Domain Glossary - capability-diff

**Feature:** 0000009-capability-diff
**Version:** 0.10.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Capability | A kind of power that code uses, such as network calls or running a command | power | scanner |
| Dynamic code | Code that runs text as code, through `eval`, `new Function`, or the `vm` module | eval | scanner |
| Obfuscation | Code rewritten to hide its meaning, such as `_0x` names or long hex escape runs | obfuscated code | scanner |
| Code bytes | The total size of a tarball's `.js`, `.cjs`, and `.mjs` files | code size | scanner |
| Tarball summary | The file list, capabilities, and code bytes that the client keeps for one tarball | summary | scanner |
