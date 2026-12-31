# ADR-0107: RubyGems content signals

**Status:** Accepted
**Date:** 2026-12-31
**Decided by:** agent

## Context

North-star item 6 also asks the young package signals to read `extconf.rb`. A gem runs its `extconf.rb` when it builds a native extension at install. A gem can also ship `lib/rubygems_plugin.rb`, which RubyGems loads on every `gem` command. The gem identity check compares hashes and reads no file contents.

## Options

1. For a young gem, read the `.gem` file. Block when an `extconf.rb` or a `rubygems_plugin.rb` downloads and runs code.
2. Read every gem, whatever its age.
3. Warn only.

## Decision

Option 1, with the same 30-day gate and the same `downloadsAndRuns` rule as PyPI (ADR-0106). The rule adds the Ruby forms `eval(Net::HTTP.get(..))` and `eval(URI.open(..).read)`. The scanner verifies the `.gem` against its RubyGems `sha` and reads it in memory. It runs no Ruby.

## Consequences

- `gem-archive.mjs` reads `rubygems.org/gems/{name}-{version}.gem` and lists the files that hit.
- `walkTar` takes an option to keep the top folder, as `data.tar.gz` has none.
- The benchmark adds a malicious plugin sample and a benign plugin sample.
