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
- `licence` and `maintenance-health` for a GitHub pin, which read the deps.dev project record of the repo. The licence comes from the repo head, not the pin ([ADR-0060](adr/0060-swift-registry-checks.md)).
- A `pkg:swift` component in the SBOM, such as `pkg:swift/github.com/apple/swift-nio@2.0.0`.

The registry and source checks serve npm only. The reputation check reads the age, stars, and forks of each pin's GitHub repo from the GitHub API. It sends the scan token when you set one. If that read fails, it reads stars and forks from deps.dev, and the first deps.dev publish time stands in for the age ([ADR-0089](adr/0089-swift-depsdev-fallback.md)). A repo 90 days old or less with 0 stars and 0 forks warns at 5 points ([ADR-0076](adr/0076-go-swift-reputation.md)). A pin on another host gets no licence or maintenance finding.

A Swift owner or repo name must hold only letters, digits, `_`, `.`, and `-`, and never be `.` or `..`. Other names get no deps.dev read ([ADR-0091](adr/0091-security-hardening.md)).
