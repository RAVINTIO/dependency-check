---
title: "Swift packages"
summary: "The Swift lockfile the scanner reads, how each package gets its name, and which checks run."
---
# Swift packages

The SwiftURL adapter reads each `Package.resolved` file, versions 1 to 3. [ADR-0038](adr/0038-swift-adapter.md) records the design.

Swift apps commit this file. Most Swift libraries do not, and the scanner finds no Swift packages in a repo without it.

## Records

- Each remote pin gives one record, named by its repo URL with no scheme or `.git`, in lowercase. An example is `github.com/apple/swift-nio`.
- A tagged pin takes its version. A branch pin takes its commit as the version.
- A registry pin gives one record, named by its identity in lowercase.
- Local and file system pins name code on disk. They give no record.
- No package counts as direct or dev, as the file does not mark them. The report notes this on the lockfile entry.
- A file that is not SwiftPM JSON, or a version other than 1 to 3, makes the lockfile unread.

## Checks

These checks and outputs serve Swift packages:

- `known-vulnerability`, with OSV ecosystem `SwiftURL`. It matches advisory names without case.
- `integrity-missing`, which gives each git pin an `info` finding, as a git pin holds a commit and no hash. A registry pin holds no hash either, so it gets a 20-point `warn` finding.
- A `pkg:swift` component in the SBOM, such as `pkg:swift/github.com/apple/swift-nio@2.0.0`.

The registry, licence, maintenance, reputation, and source checks serve npm only.
