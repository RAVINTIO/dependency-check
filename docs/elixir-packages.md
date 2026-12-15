---
title: "Elixir packages"
summary: "The Elixir lockfile the scanner reads, how each package gets its name, and which checks run."
---
# Elixir packages

The Hex adapter reads each `mix.lock` file. [ADR-0041](adr/0041-hex-adapter.md) records the design.

Elixir apps commit this file. Many Elixir libraries do not, and the scanner finds no Elixir packages in a repo without it.

## Records

- Each Hex entry gives one record, named by the Hex package in its tuple, such as `plug`. The map key can differ from that name.
- A Hex entry takes its outer hash as its integrity. That hash is the SHA-256 of the package tarball. An older entry with no outer hash has none.
- Each git entry gives one record, named by its key. Its commit serves as the version.
- No package counts as direct or dev, because the scanner does not run the code in `mix.exs`. The report notes this on the lockfile entry.
- A file that is not a Mix map, or an entry of an unknown kind, makes the lockfile unread.

The reader handles the one-line entries that Mix writes. A hand-edited entry over several lines makes the file unread.

## Checks

These checks and outputs serve Elixir packages:

- `known-vulnerability`, with OSV ecosystem `Hex`.
- `integrity-missing`, which gives each git entry an `info` finding. A git entry holds a commit, not a hash. A Hex entry with no outer hash gets a 20-point `warn` finding.
- `licence` and `maintenance-health` for a Hex entry, which read hex.pm. The licence comes from the package, not the version. A retired version warns ([ADR-0062](adr/0062-hex-registry-checks.md)).
- A `pkg:hex` component in the SBOM, such as `pkg:hex/plug@1.3.0`.

These checks also serve a `hexpm` entry ([ADR-0072](adr/0072-pub-hex-reputation.md)):

- `registry-identity`, which blocks an outer hash that differs from the hex.pm release `checksum`.
- `reputation`, which warns on a young package with over 10,000 weekly downloads and no dependents. A young package is under 365 days old. hex.pm serves no monthly count, so the spike rule stays off.

The source checks serve npm only.

A git entry, or a Hex entry from a repo other than `hexpm`, gets no licence or maintenance finding. Its record names the repo in `resolved` ([ADR-0066](adr/0066-private-registry-hosts.md)). OSV still matches it by name.
