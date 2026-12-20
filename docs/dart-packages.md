---
title: "Dart packages"
summary: "The Dart lockfile the scanner reads, which packages it records, and which checks run."
---
# Dart packages

The Pub adapter reads each `pubspec.lock` file. [ADR-0039](adr/0039-pub-adapter.md) records the design.

Dart and Flutter apps commit this file. Many Dart libraries do not, and the scanner finds no Dart packages in a repo without it.

## Records

- Each hosted or git package gives one record, named by its pub name, such as `http`.
- `direct main` and `direct overridden` packages count as direct. `direct dev` packages count as direct and dev.
- `transitive` packages count as neither direct nor dev.
- SDK and path packages name code in the Flutter SDK or the repo. They give no record.
- A hosted package takes its `sha256` hash as its integrity.
- A git package resolves to its repo URL and commit.
- A file with no `packages` map, or a package with no version or an unknown source, makes the lockfile unread.

The reader handles the YAML form that pub writes. A hand-edited file in another YAML form may go unread.

## Checks

These checks and outputs serve Dart packages:

- `known-vulnerability`, with OSV ecosystem `Pub`.
- `integrity-missing`, which gives each git package an `info` finding. A git package holds a commit, not a hash.
- `licence` and `maintenance-health` for a hosted package, which read pub.dev. The licence comes from the `license:` score tags of the latest version. A discontinued package or a retracted version warns ([ADR-0061](adr/0061-dart-registry-checks.md)).
- `registry-identity` for a hosted pub.dev package, which blocks a `sha256` that differs from the pub.dev `archive_sha256` ([ADR-0072](adr/0072-pub-hex-reputation.md)).
- A `pkg:pub` component in the SBOM, such as `pkg:pub/http@0.12.0`.

pub.dev serves a 30-day download count only, so the reputation check skips Dart packages ([ADR-0077](adr/0077-pypi-weekly-downloads.md)). The source checks serve npm only. A git package, or one from a host other than pub.dev, gets no licence or maintenance finding. Its record names the private archive URL in `resolved` ([ADR-0066](adr/0066-private-registry-hosts.md)). OSV still matches it by name.

The scanner encodes the name and version in a hosted archive URL, and gives no URL for `.` or `..` ([ADR-0091](adr/0091-security-hardening.md)).
