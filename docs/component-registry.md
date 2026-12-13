# Component Registry

> This doc lists each component under `src/`.

## Components

| Component | Manifest | Purpose | Owns data | Data contract |
|-----------|----------|---------|-----------|---------------|
| scanner | [component.yml](../src/scanner/component.yml) | Checks each repo's npm packages against OSV, EPSS, CISA KEV, the npm registry, npm provenance, release history, source commits, deps.dev, and a popular package list. It writes scored reports. | yes | [data-contract.md](../src/scanner/docs/data-contract.md) |
