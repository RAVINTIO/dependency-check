# Release check reference

> This doc lists the check that compares each version with its previous release. The [check reference](checks.md) covers the other network checks.

## Release behaviour

The `release-behaviour` check looks for a release that behaves unlike the one before it. A takeover often ships such a release.

- The check covers each package version that the registry identity check covers.
- It reads the npm packument that the scan already holds, and sends no other request.
- The previous release is the highest lower version in semver order. A stable version skips prereleases.
- A first release has no previous release, so it gets no finding.

| Case | Decision | Points |
|------|----------|--------|
| The version has an install script, and the previous release had none | `warn` | 40 |
| The install scripts of the 2 releases differ | `warn` | 10 |
| The publisher released no version with an earlier publish date | `warn` | 10 |
| A release with the same major and minor adds a dependency | `warn` | 10 |
| Unpacked size exceeds 5 times the previous, and grows by over 1,000,000 bytes | `warn` | 10 |

- An install script is a `preinstall`, `install`, or `postinstall` script. npm runs it during the install.
- The 10-point cases count only for a version published in the last 365 days. A hostile release seldom stays up that long.
- A version that GitHub Actions published with npm provenance has a known publisher.
- A missing value on either side gives no finding for that case.
- The reason never quotes a script. It names up to 3 added dependencies whose names pass the npm name pattern.

One 10-point case stays under the default warn threshold of 20. A first-time publisher who adds a patch dependency scores 20 and warns.
