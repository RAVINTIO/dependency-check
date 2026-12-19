#!/usr/bin/env node
// Records live deps.dev Swift repo reads as replay fixtures for swift-live-fixtures.test.mjs (ADR-0089).
// Run: node src/scanner/test/fixtures/live/record-swift.mjs
// It sends no token. A failed read exits 1 and leaves the old fixture in place.
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

import { DEPSDEV_URL } from '../../../lib/depsdev.mjs';

/** Three long-lived Swift repos on GitHub, each with a deps.dev project and Go module record. */
export const MODULES = ['github.com/apple/swift-nio', 'github.com/vapor/vapor', 'github.com/apple/swift-argument-parser'];

const OUT = fileURLToPath(new URL('./swift-depsdev.json', import.meta.url));

/**
 * Reads one JSON body, or throws.
 * @param {string} url
 */
async function read(url) {
  process.stdout.write(`GET ${url}\n`);
  const response = await fetch(url, { headers: { accept: 'application/json' } });
  if (response.status !== 200) throw new Error(`${url} answered ${response.status}`);
  return response.json();
}

/** How many of the earliest and of the latest versions the fixture keeps. */
const EDGE = 3;

/**
 * Keeps the earliest and latest versions by publish time, in live order. The
 * client reads only the earliest publish time, so the rest add size and nothing else.
 * @param {{ versionKey: { version: string }, publishedAt: string }[]} versions
 */
function edgeVersions(versions) {
  const byTime = [...versions].sort((a, b) => Date.parse(a.publishedAt) - Date.parse(b.publishedAt));
  const keep = new Set([...byTime.slice(0, EDGE), ...byTime.slice(-EDGE)]);
  return versions.filter((v) => keep.has(v)).map((v) => ({ versionKey: { version: v.versionKey.version }, publishedAt: v.publishedAt }));
}

/**
 * Builds the fixture from live reads, keeping only the fields the Swift fallback reads.
 * @param {string[]} names
 */
export async function record(names = MODULES) {
  const modules = [];
  for (const name of names) {
    const packageUrl = `${DEPSDEV_URL}/v3/systems/go/packages/${encodeURIComponent(name)}`;
    const projectUrl = `${DEPSDEV_URL}/v3/projects/${encodeURIComponent(name)}`;
    const pkg = await read(packageUrl);
    const project = await read(projectUrl);
    modules.push({
      name,
      packageUrl,
      liveVersionCount: pkg.versions.length,
      package: { versions: edgeVersions(pkg.versions) },
      projectUrl,
      project: { starsCount: project.starsCount, forksCount: project.forksCount },
    });
  }
  return { recordedAt: new Date().toISOString(), source: DEPSDEV_URL, modules };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    const fixture = await record();
    await writeFile(OUT, `${JSON.stringify(fixture, null, 2)}\n`);
    process.stdout.write(`wrote ${OUT}\n`);
  } catch (error) {
    process.stderr.write(`record failed: ${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 1;
  }
}
