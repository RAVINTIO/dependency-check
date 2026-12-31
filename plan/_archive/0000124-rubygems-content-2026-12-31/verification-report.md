---
title: "Verification Report - 0000124-rubygems-content"
summary: "Each acceptance criterion checked by running the code against RubyGems and the benchmark."
---
# Verification Report - 0000124-rubygems-content

## Setup

The agent ran the gem reader from a scratch script against live `.gem` files of `ffi` 1.17.0, `nokogiri` 1.16.7, and `bundler` 2.5.16. It also asked the client for `rack` 3.1.8, an old gem. It ran the benchmark CLI, the new tests, the full suite in a clean clone, and the type check.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-187 AC-1: find the Ruby forms | Tests and live files | verified | The plugin sample m13 hits. `nokogiri`'s `ext/nokogiri/extconf.rb` reads with no hit, and so does the plugin sample b12 |
| REQ-187 AC-2: read and block a young gem | Live reads and tests with a stub client | verified | All 3 live `.gem` files matched their `sha256` and parsed. `rack` gave null with no `.gem` read. The check blocks at 100 points |
| REQ-187 AC-3: score the rule | `node src/scanner/tools/benchmark.mjs --check` | verified | `install-download` precision 1, recall 1 over 3 samples. Exit 0 |
| NFR-239: safety | Tests | verified | A hash mismatch rejects before any read |
| NFR-240: cost | Live run and unit test | verified | An old gem reads the versions JSON only |
