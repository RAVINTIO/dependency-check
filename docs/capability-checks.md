# Capability check reference

> This doc lists the check that compares the code in each version with its previous release. The [release check reference](release-checks.md) covers the packument fields.

## Capability diff

The `capability-diff` check looks for code powers that a release adds, such as a child process.

- The check covers each package version that the registry identity check covers.
- It downloads 2 tarballs from the npm registry: this version and the previous release.
- It checks each tarball against its sha512 hash before it reads a file.
- The previous release follows the release check rule. A stable version skips prereleases.
- Only a version published in the last 365 days gets the check.

The check reads each `.js`, `.cjs`, and `.mjs` file as text. It parses no JavaScript.

| Capability | Sign in the text | Points |
|------------|------------------|--------|
| Obfuscation | `_0x` names, or 20 `\x` escapes in a row | 40 |
| Child process | A load of `child_process` | 20 |
| Dynamic code | `eval(`, `new Function(`, or a load of `vm` | 20 |
| Network | A load of `http`, `https`, `http2`, `net`, `tls`, `dns`, or `dgram`, `fetch(`, `XMLHttpRequest`, or `new WebSocket` | 10 |
| File system | A load of `fs` or `fs/promises` | 5 |

- A load is `require`, `import()`, or an `import` or `export` statement. A `node:` prefix counts the same.
- A `fetch(` or `eval(` call counts with no object, or through `globalThis`, `global`, `window`, or `self`.
- The check skips a code file over 5,000,000 bytes. If the previous release holds one, no capability finding fires.
- If a tarball holds a path twice, the check reads the last copy, as npm installs it.
- A capability scores only if the previous release lacked it. Each finding is a `warn`.
- A patch release keeps the major and minor of the previous release.
- A patch release that grows its code by over half, and by over 100,000 bytes, warns for 10 points.
- A failed download gives an `info` finding with 0 points.
- A hash mismatch gives no finding here. The registry identity check reports it.

An added network or file system capability alone stays under the default warn threshold of 20.

To turn the check off, pass `--no-capability-diff`. The [usage guide](usage.md) lists every flag.
