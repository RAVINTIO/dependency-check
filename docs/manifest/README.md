# Doc manifests

Each file under `docs/` has one manifest in this folder. The manifest fixes the scope and rules of the doc.
Read the manifest before you edit a doc. `manifest.schema.json` describes each field.
A manifest with `mode: starter` reports breaches as warnings. Rewrite the doc, then remove that key.

## Docs

- `docs/adr/`: one file per architecture decision. Manifest: `adr.yml`.
- `docs/architecture-overview.md`: components, data, and key decisions.
- `docs/capability-checks.md`: the decisions and points of the capability diff check.
- `docs/malware-benchmark.md`: the labelled malware corpus and the score of each rule.
- `docs/checks.md`: the decisions and points of each check that makes network calls.
- `docs/component-registry.md`: one row per component.
- `docs/decisions-index.md`: one row per ADR.
- `docs/dependency-graph.md`: component and external dependencies.
- `docs/maintenance-checks.md`: the decisions and points of the maintenance check.
- `docs/provenance-checks.md`: the decisions and points of the provenance checks.
- `docs/reputation-checks.md`: the decisions and points of the reputation check.
- `docs/licence-checks.md`: the decisions and points of the licence check, and the SBOM file.
- `docs/policy-checks.md`: the source import read, the unused-dependency check, the dev-only weight, and the allowlist.
- `docs/release-checks.md`: the decisions and points of the release check.
- `docs/lockfile-forms.md`: the npm lockfile forms the scanner reads, and their direct and dev flags.
- `docs/python-lockfiles.md`: the Python lockfiles the scanner reads, their flags, and the checks that serve PyPI.
- `docs/go-modules.md`: the Go files the scanner reads, their flags and hashes, and the checks that serve Go.
- `docs/rust-crates.md`: the Rust lockfile the scanner reads, its flags and hashes, and the checks that serve crates.
- `docs/ruby-gems.md`: the Ruby lockfile the scanner reads, its flags and hashes, and the checks that serve gems.
- `docs/php-packages.md`: the PHP lockfile the scanner reads, its flags and licences, and the checks that serve PHP packages.
- `docs/dotnet-packages.md`: the .NET lockfile the scanner reads, its flags and hashes, and the checks that serve .NET packages.
- `docs/java-gradle.md`: the Gradle lockfile the scanner reads, its flags, and the checks that serve Java packages.
- `docs/mutation-testing.md`: how to run the mutation runner and read its report.
- `docs/java-maven.md`: how the scanner resolves Maven projects, their flags, and when it skips a `pom.xml`.
- `docs/swift-packages.md`: the Swift lockfile the scanner reads, how it names packages, and the checks that serve them.
- `docs/dart-packages.md`: the Dart lockfile the scanner reads, which packages it records, and the checks that serve them.
- `docs/elixir-packages.md`: the Elixir lockfile the scanner reads, how it names packages, and the checks that serve them.
- `docs/scala-packages.md`: the Scala lockfile the scanner reads, which packages it records, and the checks that serve them.
- `docs/r-packages.md`: the R lockfile the scanner reads, which packages it records, and the checks that serve them.
- `docs/haskell-packages.md`: the Haskell lockfiles the scanner reads, which packages they record, and the checks that serve them.
- `docs/cpp-packages.md`: the C++ files the scanner reads, which packages they record, and the checks that serve them.
- `docs/github-actions.md`: the workflow files the scanner reads, how it names actions, and the checks that serve them.
- `docs/usage.md`: how to run a scan.
