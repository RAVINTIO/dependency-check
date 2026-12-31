---
title: "Domain Glossary - campaign-fingerprints"
summary: "Definitions of domain terms used within this feature."
status: "active"
version: "0.97.0"
---
# Domain Glossary - campaign-fingerprints

**Feature:** 0000125-campaign-fingerprints
**Version:** 0.97.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Code shape | The sha256 of a code file's tokens, with string, template, and number literals masked | shape, fingerprint | scanner |
| Campaign | Many packages that one actor publishes from one code base | none | scanner |
| Seed list | `campaigns.json`, the known shapes with their campaign names | none | scanner |
