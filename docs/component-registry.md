# Component Registry

> This doc lists each component under `src/`.

## Components

| Component | Manifest | Purpose | Owns data | Data contract |
|-----------|----------|---------|-----------|---------------|
| scanner | [component.yml](../src/scanner/component.yml) | Checks each repo's npm packages against OSV, EPSS, CISA KEV, the npm registry, provenance, source commits, and a popular list. Writes scored reports | yes | [data-contract.md](../src/scanner/docs/data-contract.md) |
