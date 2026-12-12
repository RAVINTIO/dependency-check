---
title: "Requirement: REQ-019 - report writer"
summary: "Write private report files that never replace a file, clean up on failure, and escape every value in the Markdown report."
status: "active"
version: "0.3.4"
---
# Requirement: REQ-019 - report writer

**Feature:** 0000027-bug-hunt-round-4
**Source:** US-020, US-021
**Priority:** must-have

## User Story

As a repo owner, I get private report files that never replace another file.

## Functional Requirements
- `writeReport` writes each report file with mode 0600.
- It writes each file to a temporary file with a random name, opened with exclusive create. It never follows a link at that path.
- It links the temporary file to the report name. It never replaces an existing file.
- If a report name exists, it adds `-1`, `-2`, and so on to the stem, up to `-99`. The JSON and Markdown files always share one stem.
- If a write fails, it removes the temporary files and any report file this call made. It then raises the first error. A failed cleanup never fails a finished write.
- The Markdown report replaces each control, bidi, or zero-width character in a value with `?`.
- It escapes `[`, `]`, `*`, `_`, and `~` with a backslash, beside the existing escapes. With no bracket left, `!` and `(` start no link or image.
- It cuts each value at 300 characters and adds `...`.

## Acceptance Criteria
- [ ] AC-1: Private and safe files
  - Given an output folder with a link planted at every old temporary name
  - When `writeReport` runs
  - Then both report files have mode 0600, and the link target stays unchanged
- [ ] AC-2: No replaced report
  - Given two reports with the same `generatedAt`, and a Markdown path that is a folder
  - When `writeReport` runs for each
  - Then the second pair gets the `-1` stem, and the failed write leaves no new file behind
- [ ] AC-3: Escaped Markdown
  - Given a package named `![x](http://evil.example/p.png)` with a version that holds ESC and NUL
  - When the Markdown report renders
  - Then the row holds no unescaped `![`, `](`, or control character

## Dependencies
- None.
