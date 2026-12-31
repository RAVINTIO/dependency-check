---
title: "Ruby gems"
summary: "The Ruby lockfile the scanner reads, how each gem gets its flags and hash, and which checks run."
---
# Ruby gems

The RubyGems adapter reads each `Gemfile.lock` file. [ADR-0033](adr/0033-ruby-adapter.md) records the design. CI checks the JSDoc types of this code with strict `tsc` ([ADR-0097](adr/0097-strict-jsdoc-type-check.md)).

## Records

- Each gem version in a `GEM` or `GIT` section gives one record.
- A gem built for several platforms, such as `nokogiri`, gives one record. Each platform checksum becomes one of its hashes.
- A gem in a `PATH` section is the repo's own code. It gives no record, and each gem it needs counts as direct.
- Each gem that `DEPENDENCIES` names counts as direct.
- Every gem counts as a runtime dependency, as `Gemfile.lock` does not record Gemfile groups.
- A spec line the parser cannot read makes the file unread. The reason names the line.

## Checks

These checks and outputs serve gems:

- `known-vulnerability`, with OSV ecosystem `RubyGems`.
- `integrity-missing`, which warns when a registry gem has no `CHECKSUMS` entry. Bundler writes that section from version 2.5 on. A git gem gets an `info` finding.
- A `pkg:gem` component in the SBOM, with its SHA-256 hashes.
- `licence` and `maintenance-health`, from the RubyGems version data. A yanked gem warns ([ADR-0056](adr/0056-ruby-registry-checks.md)).

- `registry-identity`, which blocks a gem whose `CHECKSUMS` hash differs from the RubyGems versions API ([ADR-0070](adr/0070-crates-gems-reputation.md)). It also blocks a gem under 30 days old whose `extconf.rb` or plugin [downloads and runs code](capability-checks.md#rubygems-content) ([ADR-0107](adr/0107-rubygems-content-signals.md)).

RubyGems serves no download time series, so the reputation check skips gems ([ADR-0077](adr/0077-pypi-weekly-downloads.md)). The source checks serve npm only.
