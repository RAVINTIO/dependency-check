---
title: "Domain Glossary - registry-identity"
summary: "Definitions of domain terms used within this feature."
status: "active"
version: "0.4.0"
---
# Domain Glossary - registry-identity

**Feature:** 0000004-registry-identity
**Version:** 0.4.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Packument | The registry document for one package name, with every version and its publish date | package document | scanner |
| SRI digest | A hash token in the form `{algorithm}-{base64}` | integrity hash | scanner |
| Tarball URL | The `resolved` URL of a lockfile entry on the npm registry host | resolved URL | scanner |
| npm registry host | `registry.npmjs.org` or its mirror `registry.yarnpkg.com` | public registry | scanner |
| Slopsquatting | Publishing a package under a name that an AI tool invents, so that it gets installed | none | scanner |
