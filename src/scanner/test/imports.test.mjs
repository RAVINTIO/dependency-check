import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

import {
  MAX_SOURCE_FILE_BYTES,
  MAX_SOURCE_FILES,
  createImportCollector,
  importedPackages,
  packageOfSpecifier,
  readFolderImports,
  scriptPackages,
} from '../lib/imports.mjs';

const sorted = (set) => [...set].sort();

describe('REQ-057 source imports: specifiers', () => {
  it('maps a subpath to its package', () => {
    assert.equal(packageOfSpecifier('lodash'), 'lodash');
    assert.equal(packageOfSpecifier('lodash/fp'), 'lodash');
    assert.equal(packageOfSpecifier('@scope/pkg'), '@scope/pkg');
    assert.equal(packageOfSpecifier('@scope/pkg/deep/x.js'), '@scope/pkg');
  });

  it('gives no package for a path, a built-in, or a bad name', () => {
    for (const spec of ['./a', '../b', '/abs', 'node:fs', 'fs', 'fs/promises', 'path', '@scope', '', 'http://x', 'a b', '#internal', 'data:text/javascript,1']) {
      assert.equal(packageOfSpecifier(spec), null, spec);
    }
  });
});

describe('REQ-057 source imports: importedPackages', () => {
  it('AC-1 finds static, dynamic, require, and subpath imports once each', () => {
    const text = [
      "import a from 'alpha';",
      'import { b } from "beta/sub";',
      "import * as c from 'gamma'",
      "import 'side-effect';",
      "export { d } from '@scope/delta/x';",
      "export * from 'epsilon';",
      "const e = await import('zeta');",
      "const f = require('eta');",
      'const g = require( "theta/lib" );',
      "const h = require.resolve('iota');",
      "import type { T } from 'kappa';",
      "import x from './local';",
      "import fs from 'node:fs';",
      "const again = require('alpha');",
      'import {\n  multi,\n  line,\n} from "lambda";',
      'const tpl = require(`mu`);',
    ].join('\n');

    assert.deepEqual(sorted(importedPackages(text)), [
      '@scope/delta', 'alpha', 'beta', 'epsilon', 'eta', 'gamma', 'iota', 'kappa', 'lambda', 'mu', 'side-effect', 'theta', 'zeta',
    ]);
  });

  it('ignores a computed specifier', () => {
    assert.deepEqual(sorted(importedPackages("require(name); import(`./${x}`); require('a' + b);")), []);
  });

  it('reads a minified file', () => {
    assert.deepEqual(sorted(importedPackages('var a=require("one"),b=require("two");import("three")')), ['one', 'three', 'two']);
  });
});

describe('REQ-057 source imports: scriptPackages', () => {
  it('takes each word of the root scripts that could name a package', () => {
    const manifest = JSON.stringify({ scripts: { build: 'tsc -p . && vite build', start: 'node server.js', lint: 'npx @scope/lint --fix' } });
    const names = scriptPackages(manifest);
    for (const name of ['tsc', 'vite', 'node', '@scope/lint']) assert.ok(names.has(name), name);
    assert.ok(!names.has('--fix'));
  });

  it('gives no names for bad JSON or no scripts', () => {
    assert.equal(scriptPackages('{').size, 0);
    assert.equal(scriptPackages('{"scripts": 5}').size, 0);
    assert.equal(scriptPackages('[]').size, 0);
  });
});

describe('REQ-057 source imports: the collector', () => {
  it('reads source files and the root manifest, and skips the rest', () => {
    const collector = createImportCollector();
    collector.add('src/a.ts', Buffer.from("import x from 'one'"));
    collector.add('lib/b.vue', Buffer.from("import y from 'two'"));
    collector.add('node_modules/c/index.js', Buffer.from("require('three')"));
    collector.add('pkg/node_modules/d.js', Buffer.from("require('four')"));
    collector.add('.hidden/e.js', Buffer.from("require('five')"));
    collector.add('README.md', Buffer.from("require('six')"));
    collector.add('package.json', Buffer.from(JSON.stringify({ scripts: { go: 'seven' } })));
    collector.add('sub/package.json', Buffer.from(JSON.stringify({ scripts: { go: 'eight' } })));

    const result = collector.result();
    assert.equal(result.status, 'read');
    assert.equal(result.files, 2);
    for (const name of ['one', 'two', 'seven']) assert.ok(result.names.has(name), name);
    for (const name of ['three', 'four', 'five', 'six', 'eight']) assert.ok(!result.names.has(name), name);
  });

  it('skips a file over the size cap', () => {
    const collector = createImportCollector();
    collector.add('big.js', Buffer.alloc(MAX_SOURCE_FILE_BYTES + 1, 0x20));
    collector.add('small.js', Buffer.from("require('x')"));
    assert.equal(collector.result().files, 1);
  });

  it('gives a skip when it read no source file', () => {
    const collector = createImportCollector();
    collector.add('package.json', Buffer.from('{"scripts":{"a":"b"}}'));
    assert.deepEqual(collector.result(), { status: 'skipped', reason: 'no source files' });
  });

  it('gives a skip past the file count cap', () => {
    const collector = createImportCollector({ maxFiles: 2 });
    for (const name of ['a.js', 'b.js', 'c.js']) collector.add(name, Buffer.from("require('x')"));
    assert.deepEqual(collector.result(), { status: 'skipped', reason: 'too many source files' });
  });

  it('caps the file count at 20,000 by default', () => {
    assert.equal(MAX_SOURCE_FILES, 20_000);
  });
});

describe('REQ-057 source imports: readFolderImports', () => {
  it('AC-2 skips node_modules, links, hidden folders, and big files', async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'dependency-check-imports-'));
    const outside = await fs.mkdtemp(path.join(os.tmpdir(), 'dependency-check-outside-'));
    await fs.writeFile(path.join(outside, 'x.js'), "require('outside')");
    await fs.mkdir(path.join(dir, 'src', 'deep'), { recursive: true });
    await fs.mkdir(path.join(dir, 'node_modules', 'm'), { recursive: true });
    await fs.mkdir(path.join(dir, '.git'), { recursive: true });
    await fs.writeFile(path.join(dir, 'src', 'deep', 'a.mjs'), "import a from 'kept'");
    await fs.writeFile(path.join(dir, 'index.cjs'), "require('also-kept')");
    await fs.writeFile(path.join(dir, 'node_modules', 'm', 'i.js'), "require('module-dep')");
    await fs.writeFile(path.join(dir, '.git', 'h.js'), "require('git-dep')");
    await fs.writeFile(path.join(dir, 'big.js'), `require('big-dep');${' '.repeat(2_000_000)}`);
    await fs.writeFile(path.join(dir, 'package.json'), JSON.stringify({ scripts: { t: 'script-dep' } }));
    await fs.symlink(outside, path.join(dir, 'link'));
    await fs.symlink(path.join(outside, 'x.js'), path.join(dir, 'file-link.js'));

    const result = await readFolderImports(dir);

    assert.equal(result.status, 'read');
    assert.equal(result.files, 2);
    for (const name of ['kept', 'also-kept', 'script-dep']) assert.ok(result.names.has(name), name);
    for (const name of ['module-dep', 'git-dep', 'big-dep', 'outside']) assert.ok(!result.names.has(name), name);
  });

  it('gives a skip when the folder cannot be read', async () => {
    const result = await readFolderImports(path.join(os.tmpdir(), 'dependency-check-missing-folder-xyz'));
    assert.deepEqual(result, { status: 'skipped', reason: 'source read failed' });
  });
});

describe('REQ-057 source imports: review fixes', () => {
  it('reads a hostile 1 MB file in linear time', () => {
    for (const unit of ['import ', 'export x ', 'import(', 'import from ']) {
      const text = unit.repeat(Math.floor(MAX_SOURCE_FILE_BYTES / unit.length));
      const start = process.hrtime.bigint();
      importedPackages(text);
      const ms = Number(process.hrtime.bigint() - start) / 1e6;
      assert.ok(ms < 2000, `${JSON.stringify(unit)} took ${ms} ms`);
    }
  });

  it('finds an import whose list holds a comment with a quote', () => {
    assert.deepEqual(sorted(importedPackages("import {\n  a, // don't drop\n  b,\n} from 'a'")), ['a']);
    assert.deepEqual(sorted(importedPackages("import x /* it's */ from 'b'")), ['b']);
  });

  it('finds import() and require.resolve() with a second argument', () => {
    assert.deepEqual(sorted(importedPackages("import('a', { with: { type: 'json' } }); require.resolve('b', { paths })")), ['a', 'b']);
  });

  it('reads an extensionless script that starts with a node shebang', () => {
    const collector = createImportCollector();
    collector.add('bin/cli', Buffer.from("#!/usr/bin/env node\nrequire('binonly')"));
    collector.add('bin/other', Buffer.from("#!/bin/sh\nrequire('shell')"));
    collector.add('LICENSE', Buffer.from("require('licence')"));
    const result = collector.result();
    assert.equal(result.files, 1);
    assert.ok(result.names.has('binonly'));
    assert.ok(!result.names.has('shell'));
    assert.ok(!result.names.has('licence'));
  });
});
