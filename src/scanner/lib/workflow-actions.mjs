// Reads the `uses:` lines of a GitHub Actions workflow into action records (ADR-0040).
// Each action is named `owner/repo` in lowercase. Errors never quote the input text.

import { LockfileError } from './lockfile.mjs';

const USES_LINE = /^\s*(?:-\s+)?uses:\s*(.*)$/;
const COMMIT = /^[0-9a-f]{40}$/i;
const OWNER = /^[A-Za-z0-9-]+$/;
const REPO = /^[A-Za-z0-9._-]+$/;
const TAG_COMMENT = /^#\s*(v?\d+(?:\.\d+)*(?:[-+][0-9A-Za-z.-]+)?)(?:\s|$)/;

/**
 * Splits a `uses:` value into the action text and its trailing comment.
 * @param {string} value
 */
function splitValue(value) {
  const quote = value[0];
  if (quote === '"' || quote === "'") {
    const end = value.indexOf(quote, 1);
    if (end < 0) throw new LockfileError('workflow holds a uses value with no closing quote');
    return { text: value.slice(1, end), comment: value.slice(end + 1).trim() };
  }
  const hash = value.search(/\s#/);
  return hash < 0 ? { text: value.trim(), comment: '' } : { text: value.slice(0, hash).trim(), comment: value.slice(hash).trim() };
}

/**
 * Parses one workflow file.
 * @param {string} text
 */
export function parseWorkflowActions(text) {
  /** @type {Map<string, any>} */
  const byKey = new Map();
  for (const line of text.split(/\r?\n/)) {
    const match = USES_LINE.exec(line);
    if (!match) continue;
    const { text: action, comment } = splitValue(match[1]);
    if (action.startsWith('./') || action.startsWith('../') || action.startsWith('docker://')) continue;
    const at = action.lastIndexOf('@');
    if (at <= 0 || at === action.length - 1) throw new LockfileError('workflow holds a uses line with no ref');
    const [owner, repo] = action.slice(0, at).split('/');
    if (!owner || !repo || !OWNER.test(owner) || !REPO.test(repo)) throw new LockfileError('workflow holds a uses line with no owner and repo');
    const ref = action.slice(at + 1);
    const name = `${owner}/${repo}`.toLowerCase();
    let version = ref;
    let resolved = null;
    if (COMMIT.test(ref)) {
      resolved = `git+https://github.com/${name}#${ref.toLowerCase()}`;
      const tag = TAG_COMMENT.exec(comment);
      if (tag) version = tag[1];
    }
    const key = `${name}@${version}`;
    if (!byKey.has(key)) {
      byKey.set(key, { name, version, path: key, integrity: null, license: null, resolved, direct: true, dev: false, inBundle: false, depth: 1 });
    }
  }
  const packages = [...byKey.values()];
  return { packages, rootDependencies: [...new Set(packages.map((p) => p.name))] };
}
