---
title: "Domain Glossary - npm-lockfile-forms"
summary: "Definitions of domain terms used within this feature."
status: "active"
version: "0.15.0"
---
# Domain Glossary - npm-lockfile-forms

**Feature:** 0000035-npm-lockfile-forms
**Version:** 0.15.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Companion manifest | The `package.json` in the same folder as a lockfile, read for direct and dev flags | manifest | scanner |
| Lockfile note | An optional line on a lockfile entry that names flags the scan could not set | note | scanner |
| Classic yarn lockfile | A `yarn.lock` that starts with `# yarn lockfile v1`, from Yarn 1 | yarn v1 lockfile | scanner |
| Yarn 2+ lockfile | A `yarn.lock` with a `__metadata:` block, from Yarn 2 or later | Berry lockfile | scanner |
| Specifier | One `name@range` part of a yarn entry key | descriptor | scanner |
| npm 6 lockfile | A `package-lock.json` or `npm-shrinkwrap.json` with `lockfileVersion` 1 | v1 lockfile | scanner |
