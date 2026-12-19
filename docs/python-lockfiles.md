---
title: "Python lockfiles"
summary: "The Python lockfiles the scanner reads, where each package's direct and dev flags come from, and which checks run."
---
# Python lockfiles

The PyPI adapter reads the files below. [ADR-0030](adr/0030-python-adapter.md) and [ADR-0053](adr/0053-pypi-registry-checks.md) record the design.

## Forms

| File | Direct flags | Dev flags |
|------|--------------|-----------|
| `uv.lock`, version 1 | The workspace members | Reach from the members |
| `poetry.lock`, lock version 1.x or 2.x | The `pyproject.toml` beside it | The `groups` or `category` field |
| `Pipfile.lock` | The `Pipfile` beside it | An entry only in `develop` |
| `pdm.lock`, lock version 4.x | The `pyproject.toml` beside it | A package outside the `default` group |
| `pylock.toml`, lock version 1.x | The `pyproject.toml` beside it | Reach from the `pyproject.toml` names |
| `requirements.txt` | Every pinned line | None |

- Each name takes its PEP 503 normal form, such as `typing-extensions`.
- A `sha256`, `sha384`, or `sha512` hash becomes the hash that the report and SBOM show.
- If the manifest is missing or unreadable, no package reads direct. The lockfile entry notes why.

## TOML rules

The scanner reads TOML with its own reader. A multi-line string, a bare date, a duplicate key, or a table defined twice makes the file unread. The reason names the line.

## Entries with no record

- A uv workspace member, `path`, or `directory` package gives no record.
- A Poetry `directory` or `file` package gives no record.
- A PDM `path` or editable package gives no record. So does a `pylock.toml` `directory` package.
- A `Pipfile.lock` entry with no `version`, such as a local path, gives no record.
- A requirements line with no `==` pin gives no record. The lockfile entry notes how many lines it skipped.
- The scanner ignores option lines such as `-r` and `--index-url`. It does not follow `-r` includes.

## Checks

PyPI packages get these checks:

- `known-vulnerability`, with OSV ecosystem `PyPI`.
- `integrity-missing`, which warns when an entry has no hash.
- A `pkg:pypi` component in the SBOM.
- `licence` and `maintenance-health`, from the PyPI release data ([ADR-0053](adr/0053-pypi-registry-checks.md)).
- `registry-identity`, from the PyPI project JSON ([ADR-0087](adr/0087-pypi-registry-identity.md)). See [Registry identity](checks.md#registry-identity).

`reputation` reads deps.dev publish times and dependents. For a package first published in the last 365 days, it also reads weekly and monthly downloads from pypistats.org. The download spike and unused rules then apply as they do for npm. If pypistats has no counts, a package 90 days old or less that nothing depends on warns ([ADR-0073](adr/0073-depsdev-reputation.md), [ADR-0077](adr/0077-pypi-weekly-downloads.md)). The source checks serve npm only.
