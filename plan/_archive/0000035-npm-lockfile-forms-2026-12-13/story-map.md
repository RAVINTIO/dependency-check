---
title: "Story Map - 0000035-npm-lockfile-forms"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000035-npm-lockfile-forms

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Find | Match `npm-shrinkwrap.json` and `yarn.lock` names | US-060 | REQ-064 |
| Read | Parse an npm 6 lockfile tree | US-061 | REQ-065 |
| Read | Parse a classic `yarn.lock` | US-062 | REQ-066 |
| Read | Read the `package.json` beside the lockfile | US-063 | REQ-067 |
| Read | Set direct flags from the manifest | US-061 | REQ-065 |
| Read | Set yarn dev flags by reachability | US-062 | REQ-066 |
| Report | Note incomplete flags on the lockfile entry | US-063 | REQ-067 |
| Read | Read Yarn workspace manifests | none | gap: out of scope |
| Read | Parse `pnpm-lock.yaml` and Yarn 2+ lockfiles | none | gap: out of scope |

## Gaps

- Yarn workspace manifests: the brief defers them. A backlog entry holds them.
- pnpm and Yarn 2+: roadmap row 0000052 holds them.
