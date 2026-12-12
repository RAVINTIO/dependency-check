# Dependency Graph

> This doc shows what each component depends on.

## Graph

```mermaid
flowchart LR
    scanner -->|HTTPS| github[GitHub REST API]
    scanner -->|HTTPS| osv[OSV API]
```

## Edges

| From | To | Kind | Contract |
|------|----|------|----------|
| scanner | GitHub REST API | external API | `GET /user/repos`, `GET /repos/{owner}/{repo}/contents/package-lock.json` |
| scanner | OSV API | external API | `POST /v1/querybatch`, `GET /v1/vulns/{id}` |

The scanner has no runtime package dependencies.
