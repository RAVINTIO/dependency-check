// Reads release data for GitHub Actions from the deps.dev project record of each action repo (ADR-0067).

/** The source that a failed read names. */
export const SOURCE = 'deps.dev';
/** deps.dev marks no action version as yanked, so this reason never shows. */
export const UNUSED_REASON = 'repo marked deprecated';

const ACTION_NAME = /^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)$/;
const DOT_SEGMENT = /^\.{1,2}$/;
const NOT_FOUND = Object.freeze({ found: false, license: null, homepage: null, yanked: false });

/**
 * @typedef {object} ProjectClient
 * @property {(owner: string, repo: string) => Promise<{ found: boolean, license?: string }>} project
 */

/**
 * Creates the GitHub Actions release-data client over a shared deps.dev project client.
 * @param {{ depsdev: ProjectClient }} options
 */
export function createActionsInfoClient({ depsdev }) {
  return {
    source: SOURCE,
    yankedReason: UNUSED_REASON,
    /**
     * Reads the licence and GitHub home of one action, or null when the read fails.
     * @param {{ name: string }} pkg
     */
    async info(pkg) {
      const match = ACTION_NAME.exec(String(pkg.name));
      if (!match) return NOT_FOUND;
      const [, owner, repo] = match;
      // A dot segment would walk the deps.dev and GitHub paths elsewhere.
      if (DOT_SEGMENT.test(owner) || DOT_SEGMENT.test(repo)) return NOT_FOUND;
      let project;
      try {
        project = await depsdev.project(owner, repo);
      } catch {
        return null;
      }
      if (!project.found) return NOT_FOUND;
      return { found: true, license: project.license ?? null, homepage: `https://github.com/${owner}/${repo}`, yanked: false };
    },
  };
}
