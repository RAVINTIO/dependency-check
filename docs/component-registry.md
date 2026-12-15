# Component Registry

> This doc lists each component under `src/`.

## Components

| Component | Manifest | Purpose | Owns data | Data contract |
|-----------|----------|---------|-----------|---------------|
| scanner | [component.yml](../src/scanner/component.yml) | Finds every lockfile, from npm to C++, and every GitHub Actions workflow that an adapter reads in each repo. It resolves and hashes Maven and sbt projects with `--maven` and `--sbt`, from a repo archive in GitHub mode. It gives Bioconductor packages their own ecosystem. It reads the manifest, Yarn workspace member manifests, `go.sum`, Stackage snapshot, vcpkg baseline, Gradle verification file, or action tags that a lockfile needs. It checks the packages against OSV, EPSS, CISA KEV, the npm registry, npm provenance, past releases, download counts, source commits, deps.dev, and a popular list. It checks crate, gem, Composer, NuGet, pub, and Hex entries against their registries, and weighs reputation in 7 ecosystems. It weighs licences in 17 ecosystems, skips public data for private Dart and Elixir registries, reads source imports, and writes scored reports and CycloneDX SBOMs. | yes | [data-contract.md](../src/scanner/docs/data-contract.md) |
