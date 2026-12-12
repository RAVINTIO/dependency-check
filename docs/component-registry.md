# Component Registry

> This doc lists each component under `src/`.

## Components

| Component | Manifest | Purpose | Owns data | Data contract |
|-----------|----------|---------|-----------|---------------|
| scanner | [component.yml](../src/scanner/component.yml) | Checks the npm packages of every repo against OSV, EPSS, CISA KEV, the npm registry, npm provenance, and a popular list, and writes scored reports | yes | [data-contract.md](../src/scanner/docs/data-contract.md) |
