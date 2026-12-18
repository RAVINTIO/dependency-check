---
title: "Story Map - 0000084-sarif-output"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000084-sarif-output

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Write | Build one SARIF file per scanned repo | US-142 | REQ-146 |
| Write | Skip the files on `--no-sarif` | US-142 | REQ-146 |
| Upload | Upload the file to GitHub code scanning | none | gap: out of scope |

## Gaps

- Upload: the owner's CI uploads the file. Gap: out of scope.
