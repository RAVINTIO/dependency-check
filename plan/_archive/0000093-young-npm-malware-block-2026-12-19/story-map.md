---
title: "Story Map - 0000093-young-npm-malware-block"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000093-young-npm-malware-block

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Read | Read age, maintainers, and install scripts from the packument | US-150 | REQ-154 |
| Judge | Block when every condition holds | US-150 | REQ-154 |
| Measure | Count rule matches on new npm packages | US-150 | REQ-154 |
| Judge | Block young malware with no install script | none | gap: out of scope |

## Gaps

- Young malware with no install script: the study shows no narrow signal. Gap: out of scope.
