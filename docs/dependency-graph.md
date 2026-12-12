# Dependency Graph

> This doc shows what each component depends on.

## Graph

```mermaid
flowchart LR
    scanner -->|HTTPS| github[GitHub REST API]
    scanner -->|HTTPS| osv[OSV API]
    scanner -->|HTTPS| epss[FIRST EPSS API]
    scanner -->|HTTPS| kev[CISA KEV file on GitHub]
```

## Edges

| From | To | Kind | Contract |
|------|----|------|----------|
| scanner | GitHub REST API | external API | `GET /user/repos`, `GET /repos/{owner}/{repo}/contents/package-lock.json` |
| scanner | OSV API | external API | `POST /v1/querybatch`, `GET /v1/vulns/{id}` |
| scanner | FIRST EPSS API | external API | `GET /data/v1/epss?cve={list}` |
| scanner | CISA KEV file on GitHub | external file | `GET /cisagov/kev-data/main/known_exploited_vulnerabilities.json` |

The scanner has no runtime package dependencies.
