---
title: "R packages"
summary: "The R lockfile the scanner reads, which packages it records, and which checks run."
---
# R packages

The CRAN adapter reads each `renv.lock` file. [ADR-0043](adr/0043-cran-adapter.md) records the design.

R projects that use renv commit this file. Most R package repos do not, and the scanner finds no R packages in a repo without it.

## Records

- Each package from a repository such as CRAN gives one record, named by its `Package` field.
- Each package from GitHub, GitLab, or Bitbucket gives one record. It resolves to its repo URL and commit.
- Each Bioconductor package gives one record with ecosystem `bioconductor`. A `git.bioconductor.org` URL resolves to its commit ([ADR-0049](adr/0049-bioconductor-records.md)).
- Local packages give no record.
- A record takes its `License` field as its licence, when renv wrote one.
- The file marks no package as direct or dev, so no record counts as either. The report notes this on the lockfile entry.
- Text that is not JSON, no `Packages` map, or a package with no version makes the lockfile unread.

## Checks

These checks and outputs serve R packages:

- `known-vulnerability`, with OSV ecosystem `CRAN`, or `Bioconductor` for a Bioconductor record.
- `integrity-missing`, which gives each record a 0-point `info` finding. The renv `Hash` covers the DESCRIPTION file, not the package archive.
- A `pkg:cran` component in the SBOM, such as `pkg:cran/commonmark@0.2`, with the licence. A Bioconductor record gives a `pkg:bioconductor` component.

These checks serve npm only:

- registry
- licence
- maintenance
- reputation
- source
