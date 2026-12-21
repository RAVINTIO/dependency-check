---
title: "Domain Glossary - young-npm-no-install-script"
summary: "Definitions of domain terms used within this feature."
status: "active"
version: "0.84.0"
---
# Domain Glossary - young-npm-no-install-script

**Feature:** 0000109-young-npm-no-install-script
**Version:** 0.84.0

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
