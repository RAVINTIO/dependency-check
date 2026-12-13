---
title: "Domain Glossary - go"
summary: "Definitions of domain terms used within this feature."
status: "active"
version: "0.19.0"
---
# Domain Glossary - go

**Feature:** 0000037-go
**Version:** 0.19.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Module | A Go package set with one path and version, named by a `require` line | dependency | scanner |
| stdlib record | The record that stands for the Go standard library at the toolchain version | toolchain record | scanner |
| h1 hash | The `go.sum` hash of a module's file tree, in `h1:` form | dirhash | scanner |
