---
title: "Domain Glossary - source-diff"
summary: "Definitions of domain terms used within this feature."
status: "active"
version: "0.7.0"
---
# Domain Glossary - source-diff

**Feature:** 0000033-source-diff
**Version:** 0.7.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Tarball | The gzip tar archive that npm installs for a package version | package archive | scanner |
| Source tree | The list of file paths in a repo at one commit | git tree | scanner |
| Package folder | The repo folder that holds the package's `package.json`, such as `packages/vite` in a monorepo | package directory | scanner |
| Injected file | A tarball file that the source commit lacks, in a folder that holds source files of its extension | tarball-only file | scanner |
| Build output | Files that a build writes, such as `dist/` folders, type declarations, and source maps | generated files | scanner |
