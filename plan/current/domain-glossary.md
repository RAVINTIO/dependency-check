---
title: "Domain Glossary - runtime-redirect"
summary: "Definitions of domain terms used within this feature."
status: "active"
version: "0.92.0"
---
# Domain Glossary - runtime-redirect

**Feature:** 0000120-runtime-redirect
**Version:** 0.92.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Mutant | A copy of a module with one token changed | mutation | scanner tools |
| Survivor | A mutant that every test passes | live mutant | scanner tools |
| Equivalent mutant | A mutant whose behaviour matches the original | none | scanner tools |
| Mutator | A named rule that turns one code pattern into a mutant | mutation operator | scanner tools |
| Bracket pair | The indexes of an opening bracket and its closing match | none | scanner tools |
| NoCoverage | The outcome of a mutant that no test file reaches | uncovered | scanner tools |
| Incremental cache | Stored outcomes keyed by mutant and test hashes | none | scanner tools |
| Ignored | The outcome of a mutant a disable comment covers | none | scanner tools |
| Break threshold | The score below which a run exits 1 | none | scanner tools |
| Strict check | `tsc` with `strict` and `checkJs` over JSDoc-typed JavaScript | type check | scanner tools |
| Page redirect | Code that sends the browser to another URL with `location` | redirect | scanner |
| Code owner | The account GitHub asks to review a change to a path | owner | repo |
| Shared baseline | One run that proves RED for several parallel units | none | pack |
| Sibling | Another package from the same npm account | none | scanner |
| Package gate | Package under 30 days with 1 maintainer, at any version age | none | scanner |
| Exports entry | The string target of a package's `.` export | none | scanner |
| Benchmark corpus | Labelled inert samples of malicious and benign code | none | scanner |
| Fold | Work out the string an expression yields, without running it | none | scanner |
| Navigation target | The URL a `location` call or assignment sends the browser to | none | scanner |
