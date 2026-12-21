---
title: "Domain Glossary - coverage-test-selection"
summary: "Definitions of domain terms used within this feature."
status: "active"
version: "0.80.0"
---
# Domain Glossary - coverage-test-selection

**Feature:** 0000104-coverage-test-selection
**Version:** 0.80.0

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
