---
title: "Scope - shared-http-client"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.76.0"
---
# Scope - shared-http-client

**Feature:** 0000099-shared-http-client
**Version:** 0.76.0

## In Scope
- `http-get.mjs` and nine registry clients.

## Out of Scope
- Splitting `registry-data`. Row 0000100 owns it.
- Tarball and GitHub reads.

## Deferred
- None.
