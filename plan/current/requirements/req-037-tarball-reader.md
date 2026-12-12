---
title: "Requirement: REQ-037 - tarball reader"
summary: "Download a package tarball once per run, check its sha512, and list its files in memory."
status: "active"
version: "0.7.0"
---
# Requirement: REQ-037 - tarball reader

**Feature:** 0000033-source-diff
**Source:** US-035
**Priority:** must-have

## User Story

As a repo owner, I get each verified version's tarball read once per scan, so that its files can be compared.

## Functional Requirements
- `createTarballClient({ fetch, url })` in `lib/tarball.mjs` returns `{ files(name, version, sha512) }`. The default `url` is the npm registry.
- The client sends `GET {url}/{name}/-/{unscoped name}-{version}.tgz`, with the name encoded as the registry client encodes it.
- `files` resolves to the sorted list of regular file paths, with the leading `package/` folder removed.
- The client checks the sha512 of the downloaded bytes against the given hex digest before it unzips them. A mismatch rejects with `TarballError` of kind `hash`.
- The client reads at most 64 MB, and unzips at most 256 MB. A larger tarball rejects with kind `size`.
- The tar reader handles ustar names with a prefix, GNU long names, and pax `path` records. It never writes to the disk.
- The client caches each name and version for the run. Concurrent calls share one request. It sends only `Accept`, and aborts after 60 seconds.

## Acceptance Criteria
- [ ] AC-1: Real tarball
  - Given the real `sigstore` 3.0.0 tarball and its sha512
  - When `files` runs
  - Then it lists the 9 files, such as `dist/index.js` and `package.json`
- [ ] AC-2: Hash mismatch
  - Given a tarball whose sha512 differs from the given digest
  - When `files` runs
  - Then it rejects with kind `hash`, and a later call sends no request
- [ ] AC-3: Hostile archive
  - Given a tar with a pax long name, a `../` path, and a gzip past the unzip cap
  - When `files` runs
  - Then it lists the long name as text, and rejects the oversized one with kind `size`

## Dependencies
- None.
