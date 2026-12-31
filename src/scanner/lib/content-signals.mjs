// Text rules for install code in other ecosystems: Python `setup.py` and `.pth` files (ADR-0106).
// Each rule reads text only. No code runs.

/** `curl` or `wget` output piped to a shell or to Python. */
const PIPED_DOWNLOAD = /\b(?:curl|wget)\b[^|\n'"`]*\|\s*(?:sudo\s+)?(?:sh|bash|zsh|python[0-9.]*)\b/;

/** `exec` or `eval` of a body that a URL read returns, such as `exec(urlopen(u).read())`. */
const RUN_FETCHED = /\b(?:exec|eval)\s*\(\s*(?:[\w.]*\.)?(?:urlopen|get)\s*\([^()]*\)\s*\.\s*(?:read\s*\(|text\b|content\b)/;

/** Ruby `eval` of a body from `Net::HTTP.get` or `URI.open` (ADR-0107). */
const RUBY_RUN_FETCHED = /\b(?:eval|instance_eval)\b\s*\(?\s*(?:Net::HTTP\s*\.\s*get\b|URI\s*\.\s*open\b|open\s*\(\s*['"]https?:)/;

/** A call in a `.pth` line that runs code or a shell. */
const PTH_RUN = /\b(?:exec|eval)\s*\(|\bos\s*\.\s*(?:system|popen)\s*\(|\bsubprocess\s*\.\s*\w+\s*\(/;

/**
 * Tells whether install code downloads and runs code (REQ-186, REQ-187): a download piped to a shell, or a fetched
 * body run with Python `exec` or Ruby `eval`.
 * @param {string} text
 * @returns {boolean}
 */
export function downloadsAndRuns(text) {
  return PIPED_DOWNLOAD.test(text) || RUN_FETCHED.test(text) || RUBY_RUN_FETCHED.test(text);
}

/**
 * Tells whether a `.pth` file runs code (REQ-186). Python runs each line that starts with `import` at every start.
 * A plain import, or `__import__` of a module as in the setuptools shim, does not count. The line must call
 * `exec`, `eval`, `os.system`, or `subprocess`.
 * @param {string} text
 * @returns {boolean}
 */
export function pthRunsHiddenCode(text) {
  return text.split(/\r?\n/).some((line) => /^\s*import\s/.test(line) && PTH_RUN.test(line));
}
