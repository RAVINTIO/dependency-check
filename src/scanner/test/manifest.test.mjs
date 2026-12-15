// Covers the companion package.json reader (REQ-067).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { MAX_MANIFEST_CHARS, ManifestError, parseManifest } from '../lib/manifest.mjs';

describe('req-067-manifest-note: parseManifest', () => {
  it('lists the names of each dependency field', () => {
    const manifest = parseManifest(JSON.stringify({
      dependencies: { a: '1' },
      devDependencies: { b: '1' },
      optionalDependencies: { c: '1' },
      peerDependencies: { d: '1' },
    }));
    assert.deepEqual(manifest, { runtime: ['a'], dev: ['b'], optional: ['c'], peer: ['d'], ranges: { a: '1', c: '1', b: '1', d: '1' }, workspaces: false, name: null, workspaceGlobs: [] });
  });

  it('reads a missing or malformed field as empty', () => {
    const manifest = parseManifest(JSON.stringify({ dependencies: ['a'], devDependencies: 'b' }));
    assert.deepEqual(manifest, { runtime: [], dev: [], optional: [], peer: [], ranges: {}, workspaces: false, name: null, workspaceGlobs: [] });
  });

  it('flags workspaces given as a list or as an object with packages', () => {
    assert.equal(parseManifest('{"workspaces": ["packages/*"]}').workspaces, true);
    assert.equal(parseManifest('{"workspaces": {"packages": ["a"]}}').workspaces, true);
    assert.equal(parseManifest('{"workspaces": []}').workspaces, false);
    assert.equal(parseManifest('{"workspaces": {"packages": []}}').workspaces, false);
  });

  it('keeps the first range for each name, in runtime, optional, dev, peer order, and skips a range that is not a string', () => {
    const manifest = parseManifest(JSON.stringify({ devDependencies: { a: '^2', b: 3 }, dependencies: { a: '^1' } }));
    assert.deepEqual(manifest.ranges, { a: '^1' });
  });

  it('strips a BOM', () => {
    assert.deepEqual(parseManifest('﻿{"dependencies": {"a": "1"}}').runtime, ['a']);
  });

  it('raises ManifestError for text that is too long, not JSON, or not an object', () => {
    assert.throws(() => parseManifest(' '.repeat(MAX_MANIFEST_CHARS + 1)), (error) => error instanceof ManifestError && /longer than/.test(error.message));
    assert.throws(() => parseManifest('{'), (error) => error instanceof ManifestError && error.message === 'not valid JSON');
    assert.throws(() => parseManifest('[]'), (error) => error instanceof ManifestError && error.message === 'not a JSON object');
  });
});
