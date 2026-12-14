---
title: "Scope - cpp-inventory"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.33.0"
---
# Scope - cpp-inventory

**Feature:** 0000051-cpp-inventory
**Version:** 0.33.0

## In Scope
- `conan.lock`, `conanfile.txt`, and `vcpkg.json` in any folder.
- SBOM, licence, maintenance, hash, and not-assessed results for C++ packages.

## Out of Scope
- `conanfile.py` recipes, C++ advisories, and other Conan remotes or vcpkg registries.
- An availability target for a local CLI.

## Deferred
- vcpkg baseline resolution. It blocks exact versions for vcpkg ports with no override.
