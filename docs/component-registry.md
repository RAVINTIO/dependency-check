# Component Registry

> This doc lists each component under `src/`.

## Components

| Component | Manifest | Purpose | Owns data | Data contract |
|-----------|----------|---------|-----------|---------------|
| scanner | [component.yml](../src/scanner/component.yml) | Finds every lockfile, from npm to Elixir and sbt, and every GitHub Actions workflow that an adapter reads in each repo. It resolves Maven projects with `--maven`. It reads the manifest or `go.sum` beside a lockfile that needs one. It checks the packages against OSV, EPSS, CISA KEV, the npm registry, npm provenance, past releases, download counts, source commits, deps.dev, and a popular list. It weighs licences, reads source imports, and writes scored reports and CycloneDX SBOMs. | yes | [data-contract.md](../src/scanner/docs/data-contract.md) |
