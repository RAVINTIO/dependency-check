# Capability check reference

> This doc lists the check that compares the code in each version with its previous release. The [release check reference](release-checks.md) covers the packument fields.

The checks in this reference serve npm packages only. They skip packages of other ecosystems ([ADR-0026](adr/0026-ecosystem-adapters-and-lockfile-search.md)). The same tarball read also lists files that send the browser to an outside URL. A file counts when it calls `location.assign(` or `location.replace(`, sets `location.href`, or sets `location` on a global such as `window`. The target must be a quoted http(s) URL, or a plain name that the file declares with one. A target that the [behaviour analyser](#behaviour-analyser) folds to an outside URL also counts, such as a joined or base64 URL. A `www.w3.org` XML namespace does not count, and neither does a variable named `location`. That list feeds the young redirect block in `registry-identity`, not this check ([ADR-0099](adr/0099-young-npm-redirect-block.md)).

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
| Obfuscation | A `_0x` name with 4 or more hex digits, or 20 `\x` escapes in a row | 40 |
| Child process | A load of `child_process` | 20 |
| Dynamic code | `eval(`, `new Function(`, or a load of `vm` | 20 |
| Network | A load of a network module, `fetch(`, `XMLHttpRequest`, or `new WebSocket` | 10 |
| File system | A load of `fs` or `fs/promises` | 5 |

The network modules are `http`, `https`, `http2`, `net`, `tls`, `dns`, and `dgram`.

- A load is `require`, `import()`, or an `import` or `export` statement. A `node:` prefix counts the same.
- A `fetch(` or `eval(` call counts with no object, or through `globalThis`, `global`, `window`, or `self`.
- The check reads no capability from a code file over 5,000,000 bytes. The file still counts towards the code size.
- If the previous release holds such a file, no capability finding fires.
- If a tarball holds a path twice, the check reads the last copy, as npm installs it.
- A capability scores only if the previous release lacked it. Each capability finding is a `warn`.
- A patch release keeps the major and minor of the previous release.
- A patch release that grows its code by over half, and by over 100,000 bytes, warns for 10 points.
- A failed download gives an `info` finding with 0 points.
- A hash mismatch gives no finding here. The registry identity check reports it.

An added network or file system capability alone stays under the default warn threshold of 20.

To turn the check off, pass `--no-capability-diff`. The [usage guide](usage.md) lists every flag.

## Behaviour analyser

`js-fold.mjs` works out the string that a JavaScript expression yields, and it never runs the code ([ADR-0103](adr/0103-behaviour-malware-roadmap.md)). It folds these forms:

- string, template, and number literals joined with `+`
- array `join`, `split('')`, and `reverse()`
- `atob`, `Buffer.from(.., 'base64' or 'hex').toString()`, and `String.fromCharCode`
- names that a `const`, `let`, or `var` in the same file gives a foldable value

Anything else, such as a function call or a property read, yields no value. The folder stops at 200000 tokens, a nesting depth of 8, or a string of 100000 characters.


## Hidden install payloads

`hidesPayload` folds the code argument of each run call ([ADR-0104](adr/0104-obfuscated-install-block.md)). A run call is `eval`, `Function` with or without `new`, or a `vm` run method such as `runInThisContext`. A member call such as `obj.eval(` does not count. The file hides a payload when the folded code loads `child_process` or a network module. Folded code that itself hides a payload also counts, up to 3 levels deep. The check decodes each code string once, and at most 50 per file.

The tarball read lists the install files that hide a payload. It reads the `preinstall`, `install`, and `postinstall` scripts in `package.json`. A listed file is a file that a script runs with `node`. The check resolves its path as Node does. A script with inline `node -e` code lists `package.json`. The `registry-identity` check blocks a version with an install script and a listed file, at 100 points and any age. It reads the tarball only for a version with an install script. A failed read gives an info finding.

## Exfiltration

`sendsSecrets` flags a file that uses the network and reads a secret source ([ADR-0105](adr/0105-exfiltration-rule.md)). A secret source is one of these:

- the whole `process.env` passed to `JSON.stringify`, `Object.entries`, `Object.keys`, `Object.values`, `URLSearchParams`, or `querystring.stringify`
- a recon command, such as `whoami` or `cat ~/.npmrc`, as the first argument of a `child_process` call
- a string that names a credential file, such as `.npmrc`, `.ssh`, `id_rsa`, or `.aws/credentials`

The rule folds string literals, so a joined or decoded command counts. A single variable such as `process.env.PORT` does not count, and neither does `env: process.env`. The rule tracks no data flow. The tarball read lists the install files that send secrets. The `registry-identity` check blocks a version with an install script and such a file at 100 points, as it does for a hidden payload.

## PyPI content

For a PyPI package under 30 days old, the `registry-identity` check reads the release files of the version ([ADR-0106](adr/0106-pypi-content-signals.md)). It reads the first sdist and the first wheel from `files.pythonhosted.org`. Each file must match its PyPI `sha256`, and no Python runs.

- A top-level `setup.py` counts when it pipes `curl` or `wget` to a shell or Python, or passes a fetched body to `exec`.
- A `.pth` file at the top of the wheel counts when a line starts with `import` and calls `exec`, `eval`, `os.system`, or `subprocess`.

A hit blocks the version at 100 points. A failed read or a hash mismatch gives an `info` finding that starts with `PyPI file read failed`. An older package reads no file.

## RubyGems content

For a gem under 30 days old, the `registry-identity` check reads the `.gem` file of the version from `rubygems.org` ([ADR-0107](adr/0107-rubygems-content-signals.md)). The file must match its RubyGems `sha256`, and no Ruby runs. The check reads each `extconf.rb` and `lib/rubygems_plugin.rb` inside it. A file counts when it pipes `curl` or `wget` to a shell, or passes a body from `Net::HTTP.get` or `URI.open` to `eval`. A hit blocks the version at 100 points. A failed read gives an `info` finding that starts with `RubyGems file read failed`.

## Campaign shapes

A campaign publishes many copies of one file under other package names and hosts. The `registry-identity` check reads the tarball of each npm package under 30 days old. It blocks a version whose code file matches a seeded shape ([ADR-0108](adr/0108-campaign-fingerprints.md)).

- A shape is the sha256 of the file's tokens, with each string, template, and number replaced by one marker.
- Comments and white space play no part. A file under 30 tokens has no shape.
- `src/scanner/lib/campaigns.json` holds the seeds. Each seed names its campaign and source.
- `node src/scanner/tools/campaign-shape.mjs {file}` prints the shape of a file to seed it.
