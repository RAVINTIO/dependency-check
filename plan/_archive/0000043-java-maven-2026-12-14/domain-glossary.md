---
title: "Domain Glossary - java-maven"
summary: "Definitions of domain terms used within this feature."
status: "active"
version: "0.25.0"
---
# Domain Glossary - java-maven

**Feature:** 0000043-java-maven
**Version:** 0.25.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Root pom | A `pom.xml` with no `pom.xml` in a parent folder of the scan | root project | scanner |
| Resolver | The `mvn` program that resolves a project into its full tree | Maven resolver | scanner |
| Module | A project the root pom lists, which the tree names on a line of its own | submodule | scanner |
