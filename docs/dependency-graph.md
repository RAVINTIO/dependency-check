# Dependency Graph

> This doc shows what each component depends on.

## Graph

```mermaid
flowchart LR
    scanner -->|HTTPS| github[GitHub REST API]
    scanner -->|HTTPS| osv[OSV API]
    scanner -->|HTTPS| epss[FIRST EPSS API]
    scanner -->|HTTPS| kev[CISA KEV file on GitHub]
    scanner -->|HTTPS| npm[npm registry]
    scanner -->|HTTPS| top[npm-high-impact file on GitHub]
    scanner -->|HTTPS| depsdev[deps.dev API]
```

## Edges

| From | To | Kind | Contract |
|------|----|------|----------|
| scanner | GitHub REST API | external API | `GET /user/repos`, `GET /repos/{owner}/{repo}/git/trees/{ref}?recursive=1`, `GET /repos/{owner}/{repo}/contents/{lockfile path}` and the manifest or `go.sum` beside a lockfile that needs one, `GET /repos/{owner}/{repo}/git/trees/{sha}`, `GET /repos/{owner}/{repo}/contents/{folder}/package.json`, `GET /repos/{owner}/{repo}/tarball`, for imports and Maven |
| scanner | OSV API | external API | `POST /v1/querybatch` with the ecosystem of each package, `GET /v1/vulns/{id}` |
| scanner | FIRST EPSS API | external API | `GET /data/v1/epss?cve={list}` |
| scanner | CISA KEV file on GitHub | external file | `GET /cisagov/kev-data/main/known_exploited_vulnerabilities.json` |
| scanner | npm registry | external API | `GET /{name}`, `GET /-/npm/v1/attestations/{name}@{version}`, `GET /{name}/-/{unscopedName}-{version}.tgz` |
| scanner | npm-high-impact file on GitHub | external file | `GET /wooorm/npm-high-impact/main/lib/top.js` |
| scanner | deps.dev API | external API | `GET /v3/projects/github.com%2F{owner}%2F{repo}` |
| scanner | PyPI files | external file | `GET files.pythonhosted.org/packages/...` for the sdist and first wheel of a young version |
| scanner | RubyGems | external API | `GET /api/v1/versions/{name}.json`, `GET /gems/{name}-{version}.gem` for a young gem |

The release behaviour check reads the npm registry packument and adds no edge. The capability diff check downloads tarballs from the npm registry and adds no edge. The reputation check calls the registry search and adds no edge. The licence check reads the npm registry packument and adds no edge. GitHub redirects the archive request to its archive host. The scanner sends that host no token.

Every lockfile parser except npm, Haskell, Bioconductor, and vcpkg reads files only and adds no edge. The Yarn workspace, Gradle verification, action tag, PyPI, RubyGems, Packagist, pub.dev, hex.pm, Hackage, R DESCRIPTION, crates.io, NuGet, and deps.dev readers add no edge either. The Maven and sbt resolvers run the local `mvn` and `sbt` programs, which are not package dependencies. The jar hasher reads their local caches. The pub.dev and hex.pm readers send no request for a private registry entry. The SBOM, VEX, and SARIF writers and the read cache use local files only and add no edge. The scanner has no runtime package dependencies.
