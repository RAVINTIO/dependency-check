---
title: "Domain Glossary - known-vulnerabilities"
summary: "Definitions of domain terms used within this feature."
status: "active"
version: "0.1.0"
---
# Domain Glossary - known-vulnerabilities

**Feature:** 0000002-known-vulnerabilities
**Version:** 0.2.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Advisory | One OSV record that names affected package versions | vulnerability, vuln | scanner |
| Advisory id | The OSV record id, such as `GHSA-...` or `MAL-...` | vuln id | scanner |
| Alias | Another id for the same advisory, such as a CVE id | none | scanner |
| Malicious advisory | An advisory whose id or alias starts with `MAL-`, or whose CWE list holds `CWE-506` | malware | scanner |
| Fix version | The lowest `fixed` event above the current version for the package | fixed in | scanner |
| Prepare step | The optional check step that runs once per repo before `run` | prefetch | scanner |
| OSV client | The object that looks up advisory ids and fetches records, with a cache for one run | none | scanner |
