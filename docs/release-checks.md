# Release check reference

> This doc lists the check that compares each version with its previous release. The [check reference](checks.md) covers the other network checks. CI checks the JSDoc types of this code with strict `tsc` ([ADR-0097](adr/0097-strict-jsdoc-type-check.md)).

The checks in this reference serve npm packages only. They skip packages of other ecosystems ([ADR-0026](adr/0026-ecosystem-adapters-and-lockfile-search.md)).

## Release behaviour

The `release-behaviour` check looks for release changes that a takeover often ships, such as an added install script.

- The check covers each package version that the registry identity check covers.
- It reads the npm packument that the scan already holds, and sends no other request.
- The previous release is the highest lower version in semver order. A stable version skips prereleases.
- A first release has no previous release, so it gets no finding.

| Case | Decision | Points |
|------|----------|--------|
| The version has an install script, and the previous release had none | `warn` | 40 |
| Both releases have install scripts, and the scripts differ | `warn` | 10 |
| Earlier releases name publishers, and none of them names this publisher | `warn` | 10 |
| The version shares its major and minor with the previous release, and adds a dependency | `warn` | 10 |
| Unpacked size exceeds 5 times the previous, and grows by over 1,000,000 bytes | `warn` | 10 |

- An install script is a `preinstall`, `install`, or `postinstall` script. npm runs it during the install.
- The 10-point cases count only for a version published in the last 365 days. A hostile release seldom stays up that long. A version with no publish date counts as older.
- A version that GitHub Actions published with npm provenance has a known publisher.
- A missing value on either side gives no finding for that case.
- The reason never quotes a script.
- A dependency reason names up to 3 added dependencies. It lists only names that pass the npm name pattern.

One 10-point case alone stays under the default warn threshold of 20. A first-time publisher who adds a patch dependency scores 20 and warns.
