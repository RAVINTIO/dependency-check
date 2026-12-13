---
title: "Story Map - 0000040-php"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000040-php

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Find | Find `composer.lock` files in any folder | US-078 | REQ-082 |
| Read | Read packages with dev flags from `packages-dev` | US-078 | REQ-082 |
| Read | Read direct flags from `composer.json` | US-078 | REQ-082 |
| Judge | Look up Packagist advisories in OSV | US-079 | REQ-083 |
| Report | Write `pkg:composer` SBOM entries | US-079 | REQ-083 |
| Judge | Detect abandoned packages | none | gap: out of scope |

## Gaps

- Abandoned packages and maintenance: they need a Packagist registry client. Backlog entry.
