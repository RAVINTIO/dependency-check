---
title: "Verification Report - 0000051-cpp-inventory"
summary: "Acceptance criteria checked by scanning Conan and vcpkg files."
---
# Verification Report - 0000051-cpp-inventory

## Setup

The agent fetched the public `vcpkg.json` files of `microsoft/terminal` and `keepassxreboot/keepassxc`. It wrote a Conan folder with a `conanfile.txt` and a Conan 2 `conan.lock`, and a malformed `vcpkg.json`. It ran `dependency-check scan --path {dir}` with no token. Port lookups reached ConanCenter, the vcpkg repo, and deps.dev live.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-104 AC-1 Conan records | CLI run | verified | `openssl` 3.2.1 and `zlib` 1.3.1. The note counts 1 range ref |
| REQ-104 AC-2 vcpkg records | CLI run | verified | Override versions for the terminal file. Baseline labels for the keepassxc file |
| REQ-104 AC-3 refusal and SBOM | CLI run | verified | Exit 4 for the malformed file. The SBOM lists `pkg:conan` and `pkg:generic` URLs |
| REQ-105 AC-1 port metadata | Test | verified | `cpp-inventory.test.mjs` reads a recipe and a port, and refuses `../x` with no request |
| REQ-105 AC-2 licence findings | CLI run | verified | `libusb` gave the weak copyleft finding. `readline` gave the no-licence finding |
| REQ-105 AC-3 maintenance findings | CLI run | verified | `libqrencode` gave the low Scorecard finding, 2.8 of 10 |
| REQ-106 AC-1 finding | CLI run | verified | Every C++ package carries `vulnerability-not-assessed` |
| REQ-106 AC-2 decision | CLI run | verified | `fmt` and `zlib` read `warn` with no other warn finding |
| REQ-106 AC-3 hash | Test | verified | `cpp-inventory.test.mjs` checks the 0-point info finding |
| NFR-111 stability | Test | verified | The full suite passed in a clean clone |
| NFR-112 fail closed | CLI run | verified | Exit 4, as in REQ-104 AC-3 |

Not verifiable: a GitHub-mode scan, as the session proxy refuses GitHub API repo reads.
