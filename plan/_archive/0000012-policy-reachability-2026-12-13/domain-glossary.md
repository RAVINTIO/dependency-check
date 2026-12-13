---
title: "Domain Glossary - policy-reachability"
summary: "Definitions of domain terms used within this feature."
status: "active"
version: "0.13.0"
---
# Domain Glossary - policy-reachability

**Feature:** 0000012-policy-reachability
**Version:** 0.13.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Specifier | The string a file passes to `import` or `require`, such as `lodash/fp` | module path | scanner |
| Import scan | The read of a repo's source for the package names it loads | importScan | scanner |
| Unused dependency | A direct runtime dependency that no source file or root script loads | dead dependency | scanner |
| Dev-only | A lockfile entry that only dev dependencies pull in, marked `dev: true` | dev | scanner |
| Allowlist | Package names or versions that decide `allow` unless a finding blocks | approved list | scanner |
| Archive | The gzip tarball of a repo's default branch that GitHub serves | tarball | scanner |
