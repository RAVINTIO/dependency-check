---
title: "C++ packages"
summary: "The C++ files the scanner reads, which packages they record, and which checks run."
---
# C++ packages

The Conan adapter reads each `conan.lock` and `conanfile.txt` file. The vcpkg adapter reads each `vcpkg.json` file. [ADR-0045](adr/0045-cpp-inventory.md) records the design.

No advisory feed covers C++ packages. The scan lists them for the SBOM, licence, and maintenance checks, and marks each one not assessed.

## Records

- Each ref in a Conan 2 `conan.lock` gives one record. `build_requires` and `python_requires` refs count as dev.
- Each node with a `ref` in a Conan 1 `conan.lock` gives one record.
- Each exact ref in `conanfile.txt` gives one record. `[tool_requires]` refs count as dev. A version range, such as `boost/[>=1.80 <2]`, gives no record, and the note counts it.
- Each `vcpkg.json` dependency gives one record. A `host` dependency counts as dev.
- A vcpkg version comes from `overrides`, then `version>=`. Without either, it comes from `versions/baseline.json` at the `builtin-baseline` commit ([ADR-0050](adr/0050-vcpkg-baseline-versions.md)). A port version above 0 adds `#` and its number.
- If the scan can't read that file, or the file lacks the port, the version reads `baseline-` plus 12 commit characters. The note says why. With no baseline, the version reads `unpinned`.
- No file marks a package as direct, so no record counts as direct.
- A ref or dependency in another form makes the file unread. The scanner does not read `conanfile.py`.

## Checks

These checks and outputs serve C++ packages:

- `vulnerability-not-assessed`, which gives each record a 0-point `warn` finding. The record reads `warn` or `block`, never `allow`.
- `licence`, which judges the licence of the ConanCenter recipe or the vcpkg port. A failed lookup reads as no licence.
- `maintenance-health`, which reads the OpenSSF Scorecard of a GitHub homepage. It gives the archived and low-score findings only.
- `integrity-missing`, which gives each record a 0-point `info` finding.
- A `pkg:conan` component, such as `pkg:conan/zlib@1.3.1`, or a `pkg:generic` component for a vcpkg port.

The scanner reads recipes from ConanCenter and ports from the built-in vcpkg registry only. A package from another remote or registry gets the recipe or port of the same name.

The scanner encodes each recipe and port name before it builds a URL ([ADR-0091](adr/0091-security-hardening.md)).
