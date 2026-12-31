---
title: "North Star"
status: "achieved"
speed: "fast"
---
# North Star

> The human writes this file. A few loose lines are enough. The agent plans, builds, and merges features towards it without a human gate. The agent stops only for a real risk or a north-star conflict.

## Current priority

> The human set this priority on 2026-12-31. The agent offered four options: a JavaScript behaviour analyser, campaign detection, cross-ecosystem malware parity, and a malware benchmark in CI. The human's words: "All the above." Then: "build fast".

Detect malicious package code by what it does, measure every rule, and reach past npm. The goal closes when each item below ships or closes with a recorded reason.

1. Malware benchmark: a labelled corpus of malicious patterns and benign packages, with precision and recall for each rule in CI.
2. Behaviour analyser: a JavaScript analyser that follows constants, string joins, and basic decoding. It never runs package code.
3. Run-time redirect: the redirect rule catches a URL that the code builds at run time.
4. Obfuscated install scripts: the analyser decodes install script payloads and blocks the malicious ones.
5. Exfiltration: the analyser flags code that sends environment data or command output to the network.
6. PyPI and RubyGems content: the young package signals read `setup.py`, `.pth`, and `extconf.rb` files.
7. Campaign detection: a package that shares a fingerprint with a known campaign blocks on day 0.

## Earlier priority (literal redirect URL)

> The human set this priority on 2026-12-27, after the wider redirect gate goal ended. The agent asked whether to take backlog 0000116 next. The human's words: "Yes".

Tie the redirect signal to the URL that the page goes to. The goal closes when the item below ships or closes with a recorded reason.

1. Literal redirect URL: `redirectsPage` needs the outside URL as the target of the navigation call. Then the agent weighs reading `exports` for the entry file (backlog 0000116).

## Earlier priority (wider redirect gate)

> The human set this priority on 2026-12-25, after the backlog close goal ended. The agent asked whether to take backlog 0000114 next. The human's words: "Yes".

Block the young redirect signal past the version age gate. The goal closes when the item below ships or closes with a recorded reason.

1. Wider redirect gate: block on the redirect signal for an npm package under 30 days old with 1 maintainer, whatever the version age. A live study of the false-positive rate comes first (backlog 0000114).

## Earlier priority (backlog close and sibling check)

> The human set this priority on 2026-12-25, after the Stryker parity goal closed. The human's words: "Close 0000111 and check the stonebrook-amber siblings next".

Close the open backlog entry and measure the young redirect block on the account behind `stonebrook-amber`. The goal closes when each item below ships or closes with a recorded reason.

1. Shared baseline RED marker: `build-log-check` accepts one RED marker for parallel subagent units that share a baseline run (backlog 0000111).
2. Sibling check: run the young redirect rule against the other packages that the publisher of `stonebrook-amber` released, and record which ones it catches.

## Earlier priority (Stryker parity)

> The human set this priority on 2026-12-21, after the code improvement goal closed. The human kept the zero-dependency runner: "No, you made a good call. However, I do want you to improve the mutation testing to match the flexibility of Stryker."

Bring the zero-dependency mutation runner to the flexibility of StrykerJS, with no new dependency. The goal closes when each item below ships or closes with a recorded reason.

1. Mutator breadth: the Stryker mutator families, each named and selectable.
2. Speed: run only the tests that cover each mutant, report uncovered mutants, and reuse results from an unchanged earlier run.
3. Reports and control: a config file, many modules per run, the mutation-testing-report JSON schema, an HTML report, score thresholds, and disable comments.
4. Strict types: `tsc` checks the JSDoc types in strict mode, run through `npx` in CI only, with no dependency in `package.json`. The human approved this on 2026-12-21.
5. Action bumps and CODEOWNERS: apply Dependabot PRs #93 and #94 through the pipeline, then close them. Add CODEOWNERS with the handles the human names.
6. Registry client mutation scores: re-score the clients in backlog 0000102 with the wider mutators, and kill the survivors.
7. Young npm malware: close backlog 0000095. The human added items 5 to 7 on 2026-12-21.

## Earlier priority (code improvement)

> The human set this priority on 2026-12-20, after the malware detection goal closed. The human's words: "Go on a code improvement exercise for your next north star. Ensure engineering excellence and unit test coverage and pay attention to great security throughout. Use as many subagents as possible."

Improve the code of the scanner. The goal closes when each roadmap row from the agent's code audit ships or closes with a recorded reason.

1. Engineering excellence: remove duplication, split oversized modules, and keep each module to one responsibility.
2. Unit test coverage: measure line and branch coverage, and close the gaps the measure shows.
3. Security throughout: review every input path, outbound request, and file write, and fix each finding.
4. Mutation testing: each test must fail when the code it covers breaks. The human added this on 2026-12-20: "Mutate tests to ensure they are testing real functionality."
5. Subagents: run audits and independent units through as many subagents as the work allows.

## Earlier priority (malware detection)

> The human set this priority on 2026-12-19, after the hardening goal closed. The human listed the three open items from its report.

Detect new malware before its advisory, and close the Swift live-fixture gap. The goal closes when each item below ships or closes with a recorded reason.

1. PyPI joins the registry identity check, so a removed or young PyPI version gets flagged (backlog 0000090).
2. New npm malware gets a block, not only a warn, before its advisory exists (backlog 0000091).
3. Swift live fixtures: record live Swift reputation reads from a source this session can reach, and replay them in tests.

## Earlier priority (hardening)

> The human set this priority on 2026-12-18, after the reason-gap goal closed. The human chose all four goals the agent offered.

Harden, speed up, and widen the output of the scanner. The goal closes when each item below ships or closes with a recorded reason.

1. Live verification: run live Swift and Go reputation checks, and turn each live check into a recorded fixture test.
2. Output formats: scans emit SARIF and CycloneDX VEX, so CI tools and GitHub code scanning can read the results.
3. Performance and caching: registry reads cache on disk with a TTL and run in parallel with per-host limits.
4. Hardening review: audit every check against a fixture corpus of known-malicious packages, and file each miss in the backlog.

## Earlier priority (reason gaps)

> The human set this priority on 2026-12-16, after the gap-closing goal closed. The human's words: "Yes all these as north star", for the four goals the agent offered.

Close the gaps the gap-closing goal recorded with a reason. The goal closes when each item below ships or closes with a recorded reason.

1. Maven and sbt packages confirm their local jar hashes against Maven Central checksum files.
2. Go and Swift packages get a reputation check from a source that serves their data.
3. PyPI, NuGet, RubyGems, and pub packages get weekly download data where an allowed host serves it.
4. CRAN packages read DESCRIPTION files from CRAN itself, with the r-hub mirrors as a fallback.

## Earlier priority (gap closing)

> The human set this priority on 2026-12-15, after the backlog goal closed. The human's words: "Set all of those as the north star", for the four goals the agent offered.

Close the gaps the backlog goal left out of scope. The goal closes when each item below ships or closes with a recorded reason.

1. Reputation and registry identity checks reach every ecosystem whose registry exposes download, dependent, or publisher data.
2. Projects resolved with `--maven` or `--sbt` get package hashes from Maven Central checksum files.
3. Dart and Elixir packages from a private registry never take public registry data of the same name.
4. CRAN, Bioconductor, Hackage, and GitHub Actions packages get licence and maintenance checks where a public source holds the data.

## Earlier priority (backlog)

> The human set this priority on 2026-12-15, after the ecosystem goal closed. The human's words: "Clear backlog".

Clear the backlog. Each open entry in `plan/backlog/index.md` ships as a feature or closes with a recorded reason. The goal closes when no entry stays open.

## Earlier priority (ecosystems)

> The human set this priority on 2026-12-13, after feature 0000012 shipped and the first goal closed.

Extend Dependency Check from npm to every major package ecosystem. The seven check areas below apply to each ecosystem where its data allows.

### Ecosystems, in order

1. A shared adapter layer, and lockfiles in any folder of a repo, not only the root.
2. Every npm lockfile form: `yarn.lock`, `pnpm-lock.yaml`, npm 6 lockfiles, and `npm-shrinkwrap.json`.
3. Python, Go, and Rust.
4. Ruby and PHP.
5. .NET and Java. Gradle reads its lockfile. Maven resolves the full tree through the Maven resolver, which the scan requires.
6. Swift, Dart, and GitHub Actions workflows.
7. Elixir, Scala, R, and Haskell.
8. C++ through Conan and vcpkg manifests, as an inventory with licence and maintenance checks.

### Rules for every ecosystem

- Each ecosystem runs the vulnerability, exploit, licence, maintenance, and policy checks.
- Registry, release, and reputation checks run where the registry exposes the data.
- Language-specific checks reach each language where practical. These cover the capability diff, the source diff, and the unused-dependency read.
- A repo with no exact-version lockfile gets a skip with a reason. A skip never passes as clean.
- A package with no advisory source, such as C++, carries a visible "not assessed" mark. It never reads as a clean allow.

## Earlier priority

> The human set this priority on 2026-12-12, after feature 0000003 merged.

Test everything and explore edge cases for bugs. Loop until it's perfect.

- The human chose a fixed number of rounds as the stop rule. ADR-0009 sets it at 5.
- The five rounds shipped as features 0000024 to 0000028.

## Goal

Create a solution that will find all my GitHub repos across organisations. One by one, it reviews the dependencies within each repo to ensure the packages are viable and safe to use.

I'd organise the checks into seven areas, each answering one question about the package. Your scanner then produces a risk score and a decision for each dependency: **allow, warn or block**.

### 1. Is it the real package? (identity)

- **Exists and matches its lockfile:** the package exists in the registry, and the resolved version's hash matches what's in the lockfile.
- **Not a name trap:** check how close the name is to popular packages (typosquatting). Also check whether a private internal name appears on a public registry (dependency confusion).
- **Not brand new:** flag packages or versions under N days old. This is the main signal for slopsquatting.
- **Verifiable build origin:** check for npm provenance or a Sigstore attestation. It proves the package came from a build of the repository it names as its source.
- **Source matches the registry:** compare the published tarball with the source repo's tagged release, looking for files that appear only in the published version.

### 2. Is it known to be bad? (vulnerabilities)

- **Known vulnerabilities:** check advisories (OSV, the GitHub Advisory Database, NVD) and malicious-package feeds (OSV's MAL- entries).
- **Prioritise by real-world risk:** weight vulnerabilities by EPSS score (the likelihood they'll be exploited) and by whether they're on the CISA Known Exploited Vulnerabilities list.
- **Reachability:** does your code actually call the vulnerable function? This cuts noise dramatically.
- **Fix available:** is there a patched version, and is the upgrade a breaking change?

### 3. Is it still looked after? (maintenance)

- **Activity:** last release and last commit dates, plus how quickly issues and pull requests get a response.
- **Bus factor:** the number of active maintainers.
- **Official status:** deprecated, archived or abandoned flags.
- **OpenSSF Scorecard:** it covers branch protection, code review, CI and signed releases.

### 4. Has something suspicious changed? (behaviour)

- **Install scripts:** new or changed preinstall or postinstall scripts.
- **New capabilities:** newly added network, filesystem, child-process or `eval` use, or obfuscated or minified code where there wasn't any before.
- **Maintainer changes:** an ownership transfer or a new publisher. Account takeovers often show up this way.
- **Sudden size or dependency jumps:** a big increase in package size or in the number of packages it depends on.
- **Inconsistent versions:** a patch release (x.y.Z) that adds large new features.

### 5. Is it popular, or popular for the wrong reasons? (reputation)

- **Downloads and dependents,** compared with how old the package is.
- **Suspicious growth:** download spikes on a new package can be fake popularity.

### 6. Can we legally use it? (licence and compliance)

- **Allowed licence:** the licence is on your approved list, and it hasn't changed since the version you last approved.
- **Inventory:** the dependency appears in your SBOM (software bill of materials).

### 7. Does your own policy allow it?

- **Approved list:** the package is on your allowlist or registry approved list.
- **Not unused:** flag dependencies nothing actually imports. They add risk for no benefit.
- **Depth:** score the transitive dependencies too, not only the direct ones.

### Design tips

- **Score every version, not only the package once.** A safe package can become unsafe through a single release.
- **Use existing data sources rather than building your own:** deps.dev, OSV, OpenSSF Scorecard and the registry APIs already provide most of this.
- **Keep each decision auditable:** record which checks fired and why the scanner allowed or blocked each package.

## Next goals

None.

## Limits

None.

## Quality bar

Pack defaults.

## Status

`status` in the front matter takes `active` or `achieved`. The agent sets `achieved` when the roadmap holds no planned feature. Set it back to `active`, and extend the goal, to restart the loop.

`speed` takes `standard` or `fast`. A missing or unknown value counts as `standard`.
