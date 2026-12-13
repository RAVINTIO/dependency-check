---
title: "Domain Glossary - release-behaviour"
summary: "Definitions of domain terms used within this feature."
status: "active"
version: "0.9.0"
---
# Domain Glossary - release-behaviour

**Feature:** 0000008-release-behaviour
**Version:** 0.9.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Install script | A `preinstall`, `install`, or `postinstall` script, which npm runs when it installs the package | lifecycle script | scanner |
| Previous release | The highest published version lower than this one. A stable version skips prereleases. | predecessor | scanner |
| Publisher | The npm account in a version's `_npmUser` field, which published that version | `_npmUser` | scanner |
| Trusted publishing | npm publishing from a GitHub Actions workflow with provenance and no long-lived token | OIDC publishing | scanner |
| Patch release | A version with the same major and minor as its previous release | patch | scanner |
