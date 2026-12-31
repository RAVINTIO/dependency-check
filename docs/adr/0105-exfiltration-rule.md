# ADR-0105: Exfiltration rule

**Status:** Accepted
**Date:** 2026-12-31
**Decided by:** agent

## Context

North-star item 5 asks the analyser to flag code that sends environment data or command output to the network. Malware posts all of `process.env`, the output of `whoami` or `hostname`, or the contents of `.npmrc`. Benign code reads one variable such as `process.env.PORT`, or passes `env: process.env` to a child process.

## Options

1. Flag a file that uses the network and also reads a secret source. A source is the whole environment in serial form, a recon command run through `child_process`, or a credential file path.
2. Track data flow from each source to each network call.
3. Flag any file that reads `process.env` and uses the network.

## Decision

Option 1. The scanner parses no JavaScript (ADR-0002), so full data flow is out of reach. Option 3 flags every configured client. The sources in option 1 are rare in benign code.

The rule folds string literals, so a hidden command or path still counts. It blocks only when an install script runs the file, as in ADR-0104. The benchmark scores the rule on every file.

## Consequences

- `sendsSecrets` joins `hidesPayload` in `capabilities.mjs`.
- The tarball summary lists `exfiltratingInstallFiles`. The `registry-identity` check blocks at 100 points.
- A library that uploads its own config file under a credential name could warn falsely. The live re-measure in row 0000126 reads that rate.
