---
title: "Story Map - 0000052-pnpm-yarn-berry"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000052-pnpm-yarn-berry

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Find | Match `pnpm-lock.yaml` names | US-065 | REQ-069 |
| Read | Read YAML text into plain data | US-064 | REQ-068 |
| Read | Refuse YAML outside the subset by line | US-064 | REQ-068 |
| Read | Parse pnpm 5.x, 6.x, and 9.x packages | US-065 | REQ-069 |
| Read | Set pnpm direct and dev flags from importers | US-065 | REQ-069 |
| Read | Parse Yarn 2+ entries | US-066 | REQ-070 |
| Read | Set Yarn 2+ flags from `package.json` | US-066 | REQ-070 |
| Check | Score a Yarn 2+ package with no npm hash | US-067 | REQ-071 |
| Read | Read Yarn workspace manifests | none | gap: out of scope |
| Check | Read the registry from `.npmrc` or `.yarnrc.yml` | none | gap: out of scope |

## Gaps

- Yarn workspace manifests: backlog 0000053 holds them.
- Registry config: the lockfile names no registry. Registry identity skips these packages with an info finding.
