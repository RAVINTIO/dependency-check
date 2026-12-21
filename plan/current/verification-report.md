---
title: "Verification Report - 0000108-registry-client-mutation"
summary: "Each acceptance criterion checked by a mutation run with every family and the clean-clone suite."
---
# Verification Report - 0000108-registry-client-mutation

## Setup

The agent ran the mutation runner with every family over the five modules from one config, and ran the clean-clone suite.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-173 AC-1: client scores | Mutation run | verified | `pypi-info` 59.0% to 100%, `cran-info` 50.9% to 100%, `rubygems-info` 76.6% to 100%, `depsdev-versions` 77.1% to 100% |
| REQ-174 AC-1: check score | Mutation run | verified | `known-vulnerability` 89.1% to 94.3%, with 24 survivors |
| NFR-213: score | Mutation run | verified | Total 97.6% over 1019 mutants, 14 ignored |
| NFR-214: isolation | Code read | verified | Every new test uses a stub fetch or client |
