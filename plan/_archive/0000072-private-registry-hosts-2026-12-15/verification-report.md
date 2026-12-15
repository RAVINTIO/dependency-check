---
title: "Verification Report - 0000072-private-registry-hosts"
summary: "Acceptance criteria checked by local CLI scans against live pub.dev and hex.pm."
---
# Verification Report - 0000072-private-registry-hosts

## Setup

The agent wrote two scratch repos. The `pubspec.lock` held `iconsax` from `https://pub.acme.example` and `pedantic` from pub.dev. The `mix.lock` held `ejabberd` from repo `hexpm:acme` and `phoenix_html` from `hexpm`. Both scans ran the CLI against live services with no token.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-133 AC-1 private pub host | CLI scan | verified | `iconsax` 0.0.8 gave no finding. From pub.dev it warns on a GPL licence (row 0000065) |
| REQ-133 AC-2 private Hex repo | CLI scan | verified | `ejabberd` 26.9.0 gave no finding. From `hexpm` it warns on a GPL licence (row 0000066) |
| REQ-133 AC-3 public entries | CLI scan | verified | `pedantic` warned as discontinued on pub.dev. `phoenix_html` 3.0.0 warned as retired on Hex |
| NFR-149 no leak | Test | verified | `private-registry.test.mjs` passes a fetch that throws, and both clients return not found |
| NFR-150 stability | Test | verified | The full suite passed in a clean clone, 1515 passed and 0 failed |

Not verifiable: none.
