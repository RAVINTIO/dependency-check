---
title: "Domain Glossary - build-provenance"
summary: "Definitions of domain terms used within this feature."
status: "active"
version: "0.6.0"
---
# Domain Glossary - build-provenance

**Feature:** 0000006-build-provenance
**Version:** 0.6.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| npm provenance | A signed claim that a named CI workflow built a package version from a named repo and commit | build attestation | scanner |
| Sigstore bundle | The signature, the signing certificate, and the transparency log entry for one attestation | bundle | scanner |
| DSSE envelope | A signed wrapper around a payload and its type | envelope | scanner |
| In-toto statement | The attestation payload. It names the subject package and its digest. | statement | scanner |
| Fulcio | The Sigstore authority that issues short-lived signing certificates to CI identities | none | scanner |
| Rekor | The Sigstore transparency log. Its signed entry timestamp proves when a signature was logged. | transparency log | scanner |
| Trust root | The Fulcio certificates and Rekor keys that the verifier trusts | trusted root | scanner |
| Provenance drop | A version without provenance, published after a version of the same package with it | dropped attestation | scanner |
