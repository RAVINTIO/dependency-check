// Reads `renv.lock` into R package records (ADR-0043).
// Repository, Git-host, and Bioconductor packages give records. Local packages give none.
// A Bioconductor record carries `bioconductor: true`, so the CRAN adapter can tag it (ADR-0049).
// Errors never quote the input text.

import { LockfileError } from './lockfile.mjs';

/** The note each renv lockfile entry carries. */
export const RENV_NOTE = 'renv.lock marks no direct dependency, so no package reads direct';

/** Git hosts whose packages resolve to a commit URL. */
const GIT_HOSTS = new Map([
  ['GitHub', 'github.com'],
  ['GitLab', 'gitlab.com'],
  ['Bitbucket', 'bitbucket.org'],
]);

const SAFE_PART = /^[A-Za-z0-9._-]+$/;
const BIOC_GIT = /^https:\/\/git\.bioconductor\.org\/packages\/([A-Za-z0-9._-]+)$/;
const COMMIT = /^[0-9a-f]{7,40}$/i;

/** @param {unknown} value @returns {value is Record<string, any>} */
const isMap = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);

/** @param {unknown} value @returns {value is string} */
const isText = (value) => typeof value === 'string' && value !== '';

/**
 * Parses an `renv.lock` file.
 * @param {string} text
 */
export function parseRenvLock(text) {
  let doc;
  try {
    doc = JSON.parse(text);
  } catch {
    throw new LockfileError('renv.lock is not valid JSON');
  }
  if (!isMap(doc) || !isMap(doc.Packages)) throw new LockfileError('renv.lock holds no Packages map');

  /** @type {Map<string, any>} */
  const byKey = new Map();
  for (const [key, record] of Object.entries(doc.Packages)) {
    if (!isMap(record)) throw new LockfileError('renv.lock holds a package that is not an object');
    const name = isText(record.Package) ? record.Package : key;
    if (!isText(record.Version)) throw new LockfileError('renv.lock holds a package with no version');
    const host = GIT_HOSTS.get(record.Source);
    const bioconductor = record.Source === 'Bioconductor' || (record.Source === 'Repository' && typeof record.Repository === 'string' && record.Repository.startsWith('BioC'));
    if (record.Source !== 'Repository' && !host && !bioconductor) continue;
    let resolved = null;
    const biocGit = bioconductor && typeof record.git_url === 'string' ? BIOC_GIT.exec(record.git_url) : null;
    if (biocGit && COMMIT.test(record.git_last_commit ?? '')) {
      resolved = `git+https://git.bioconductor.org/packages/${biocGit[1]}#${record.git_last_commit.toLowerCase()}`;
    } else if (host && SAFE_PART.test(record.RemoteUsername ?? '') && SAFE_PART.test(record.RemoteRepo ?? '') && COMMIT.test(record.RemoteSha ?? '')) {
      resolved = `git+https://${host}/${record.RemoteUsername}/${record.RemoteRepo}#${record.RemoteSha.toLowerCase()}`;
    }
    const id = `${name}@${record.Version}`;
    if (!byKey.has(id)) {
      byKey.set(id, {
        name,
        version: record.Version,
        path: id,
        integrity: null,
        license: isText(record.License) ? record.License : null,
        resolved,
        direct: false,
        dev: false,
        inBundle: false,
        depth: 2,
        bioconductor,
      });
    }
  }
  return { packages: [...byKey.values()], rootDependencies: [], note: RENV_NOTE };
}
