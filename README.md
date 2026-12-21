# dependency-check

`dependency-check` reads the lockfiles in each GitHub repo that your token can read, monorepo folders included. For npm it reads `package-lock.json`, `npm-shrinkwrap.json`, `pnpm-lock.yaml`, and Yarn `yarn.lock` files. For Python it reads `uv.lock`, `poetry.lock`, `Pipfile.lock`, and `requirements.txt`. For Go it reads `go.mod` with `go.sum`. For Rust it reads `Cargo.lock`, and for Ruby it reads `Gemfile.lock`. For PHP it reads `composer.lock` with `composer.json`, and for .NET it reads `packages.lock.json`. For Java with Gradle it reads `gradle.lockfile`. For Maven it runs the Maven resolver on a local `pom.xml` project when you pass `--maven`. For Swift it reads `Package.resolved`, and for Dart it reads `pubspec.lock`. For Elixir it reads `mix.lock`, and for R it reads `renv.lock`. For Haskell it reads `cabal.project.freeze` and `stack.yaml.lock`. For C++ it lists Conan and vcpkg packages and marks each one not assessed for vulnerabilities. For Scala it reads the `build.sbt.lock` file of the sbt lock plugin. For GitHub Actions it reads the workflow files in `.github/workflows/`. It scores each package version and decides `allow`, `warn`, or `block`. It exits 4 when a found lockfile goes unread, so a CI gate fails instead of passing unread code.

## What it checks

- Integrity: a registry package with no valid hash gets a `warn`. Git, `file:`, `link:`, and bundled entries carry no hash, so they pass with an `info` finding.
- Known vulnerabilities: the scanner looks up each package version in OSV and blocks malware. CISA KEV and EPSS raise the weight of an advisory.
- Registry identity: the scanner checks each package version against the npm registry. A missing unscoped package, a missing version, or a hash or URL that differs gets a `block`. A version under 7 days old or a package under 30 days old gets a `warn`.
- Name traps: a name one edit from a popular package gets a `warn`. So does a private-host name whose public namesake holds other content.
- Build provenance: the scanner verifies npm provenance with Sigstore. A bundle with a failed signature or another package's subject gets a `block`. A version that drops provenance gets a `warn`.
- Source diff: for a version with verified provenance, the scanner compares the tarball with its source commit. A tarball file that the commit lacks gets a `warn` if its commit folder holds a file with the same extension.
- Maintenance health: a deprecated version or an archived GitHub repo gets a `warn`. An idle repo, a sole maintainer, and a low OpenSSF Scorecard add points.
- Release behaviour: a release that adds an install script gets a `warn`. A different install script, a first-time publisher, an added patch dependency, and a size jump add points.
- Capability diff: a release that adds a child process, dynamic code, or obfuscated code gets a `warn`. Added network or file system use adds points.
- Reputation: a young package whose downloads spike, or that draws heavy downloads with no dependents, adds points.

The licence check warns on a package with no licence or a licence outside its permissive approved list. Each scan also writes a CycloneDX SBOM per scanned repo.

The `unused-dependency` check adds 10 points to a direct runtime dependency that no source file or root script imports. A `warn` advisory on a dev-only package carries half its points. `--allow-package` accepts a package unless it blocks.

## Quick start

1. Install Node.js 22 or later. The scanner has no npm dependencies.
2. Set a GitHub token: `export GITHUB_TOKEN=...`.
3. Run `node src/scanner/bin/dependency-check.mjs scan`.
4. Read the JSON and Markdown reports in the `reports` folder.

To scan one local folder with no token, run `node src/scanner/bin/dependency-check.mjs scan --path ../my-app`.

## Learn more

- The [usage guide](docs/usage.md) covers flags, exit codes, and the report.
- The [check reference](docs/checks.md) lists the decisions and points of each check that makes network calls.
- The [provenance check reference](docs/provenance-checks.md) lists the decisions and points of the build provenance and source diff checks.
- The [maintenance check reference](docs/maintenance-checks.md) lists the decisions and points of the maintenance health check.
- The [release check reference](docs/release-checks.md) lists the decisions and points of the release behaviour check.
- The [capability check reference](docs/capability-checks.md) lists the decisions and points of the capability diff check.
- The [reputation check reference](docs/reputation-checks.md) lists the decisions and points of the reputation check.
- The [licence check reference](docs/licence-checks.md) gives the decisions and points of the licence check. It also describes the SBOM file.
- The [policy check reference](docs/policy-checks.md) covers source imports, unused dependencies, dev-only advisories, and the allowlist.
- The [data contract](src/scanner/docs/data-contract.md) defines the report schema.
- The [decisions index](docs/decisions-index.md) lists the design decisions.

## Test

Run `npm test`.

## Type check

The code is JavaScript with JSDoc types. CI checks them with strict `tsc` through `jsconfig.json`. To run the same check locally, install the pinned versions without saving them:

```sh
npm install --no-save --ignore-scripts typescript@7.1.2 @types/node@22.20.8
npx --no-install tsc -p jsconfig.json
```
