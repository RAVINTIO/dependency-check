# Component Registry

> This doc lists each component under `src/`.

## Components

| Component | Manifest | Purpose | Owns data | Data contract |
|-----------|----------|---------|-----------|---------------|
| scanner | [component.yml](../src/scanner/component.yml) | Finds every npm, pnpm, Yarn, and Python lockfile in each repo. It reads the manifest beside an npm 6, Yarn, Poetry, or Pipenv lockfile. It checks the packages against OSV, EPSS, CISA KEV, the npm registry, npm provenance, past releases, download counts, source commits, deps.dev, and a popular list. It weighs licences, reads source imports, and writes scored reports and CycloneDX SBOMs. | yes | [data-contract.md](../src/scanner/docs/data-contract.md) |
