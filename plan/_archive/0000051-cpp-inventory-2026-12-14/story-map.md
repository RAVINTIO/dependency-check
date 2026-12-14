---
title: "Story Map - 0000051-cpp-inventory"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000051-cpp-inventory

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Find | Find `conan.lock`, `conanfile.txt`, and `vcpkg.json` files in any folder | US-100 | REQ-104 |
| Read | Read Conan refs and vcpkg dependencies | US-100 | REQ-104 |
| Judge | Look up recipe and port licences and homepages | US-101 | REQ-105 |
| Judge | Mark each package not assessed for vulnerabilities | US-102 | REQ-106 |
| Report | Write `pkg:conan` and `pkg:generic` SBOM entries | US-100 | REQ-104 |
| Read | Resolve a vcpkg baseline to exact port versions | none | gap: out of scope |

## Gaps

- Baseline resolution: the baseline commit names a vcpkg registry state, not port versions. A backlog entry covers it.
