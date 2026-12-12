# Component Registry

> This doc lists each component under `src/`.

## Components

| Component | Manifest | Purpose | Owns data | Data contract |
|-----------|----------|---------|-----------|---------------|
| scanner | [component.yml](../src/scanner/component.yml) | Finds repos, checks npm package versions against OSV, EPSS, CISA KEV, and the npm registry, scores them, and writes scan reports | yes | [data-contract.md](../src/scanner/docs/data-contract.md) |
