import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { CAPABILITIES, findCapabilities, isCodeFile } from '../lib/capabilities.mjs';

const found = (text) => [...findCapabilities(text)].sort();

describe('REQ-048 tarball capabilities: patterns', () => {
  it('lists the 5 capabilities', () => {
    assert.deepEqual([...CAPABILITIES], ['obfuscation', 'child-process', 'dynamic-code', 'network', 'filesystem']);
  });

  it('AC-1 finds child process use, dynamic code, and obfuscation', () => {
    assert.deepEqual(found('const cp = require("node:child_process"); eval(x); var _0xabc123 = 1;'), [
      'child-process',
      'dynamic-code',
      'obfuscation',
    ]);
  });

  it('finds each network form', () => {
    for (const text of [
      "require('https')",
      'import http from "node:http"',
      "import('net')",
      "const t = require( 'tls' )",
      'await fetch(url)',
      'new XMLHttpRequest()',
      'new WebSocket(u)',
      "require('dns')",
      "require('dgram')",
      "require('http2')",
    ]) {
      assert.deepEqual(found(text), ['network'], text);
    }
  });

  it('finds filesystem and child process forms, with or without node:', () => {
    assert.deepEqual(found("require('fs')"), ['filesystem']);
    assert.deepEqual(found('import { readFile } from "fs/promises"'), ['filesystem']);
    assert.deepEqual(found("import cp from 'node:child_process'"), ['child-process']);
  });

  it('finds dynamic code through eval, new Function, and vm', () => {
    assert.deepEqual(found('eval (code)'), ['dynamic-code']);
    assert.deepEqual(found('new Function("a", "return a")'), ['dynamic-code']);
    assert.deepEqual(found("require('node:vm')"), ['dynamic-code']);
  });

  it('finds obfuscation in a long hex escape run', () => {
    assert.deepEqual(found(`"${'\\x41'.repeat(20)}"`), ['obfuscation']);
    assert.deepEqual(found(`"${'\\x41'.repeat(19)}"`), []);
  });

  it('ignores look-alikes', () => {
    for (const text of [
      'evaluate(x)',
      'medieval(x)',
      'prefetch(x)',
      "require('fsevents')",
      "require('https-proxy-agent')",
      "require('./fs')",
      'Function.prototype.call',
      'const _0x12 = 1',
      'my_0xabcd = 1',
      'retrieval(x)',
    ]) {
      assert.deepEqual(found(text), [], text);
    }
  });

  it('tells code files by extension', () => {
    assert.equal(isCodeFile('lib/a.js'), true);
    assert.equal(isCodeFile('a.cjs'), true);
    assert.equal(isCodeFile('a.mjs'), true);
    assert.equal(isCodeFile('a.json'), false);
    assert.equal(isCodeFile('a.d.ts'), false);
    assert.equal(isCodeFile('README.md'), false);
  });
});

describe('REQ-048 tarball capabilities: review fixes', () => {
  it('finds minified ESM loads with no space before the quote', () => {
    assert.deepEqual(found('import{execSync as e}from"node:child_process";'), ['child-process']);
    assert.deepEqual(found('import"child_process";'), ['child-process']);
    assert.deepEqual(found('export*from"https";'), ['network']);
    assert.deepEqual(found('import{readFileSync as r}from"fs";'), ['filesystem']);
  });

  it('finds fetch and eval called through the global object', () => {
    assert.deepEqual(found('globalThis.fetch(u)'), ['network']);
    assert.deepEqual(found('window.fetch(u)'), ['network']);
    assert.deepEqual(found('self.fetch(u)'), ['network']);
    assert.deepEqual(found('global.fetch(u)'), ['network']);
    assert.deepEqual(found('globalThis.eval(s)'), ['dynamic-code']);
  });

  it('still skips fetch and eval on other objects', () => {
    assert.deepEqual(found('cache.fetch(u); obj.eval(s); myself.fetch(u)'), []);
  });

  it('finds loads with a template literal specifier', () => {
    assert.deepEqual(found('require(`child_process`)'), ['child-process']);
    assert.deepEqual(found('import(`node:fs`)'), ['filesystem']);
  });

  it('keeps words that end in from or import out of a match', () => {
    assert.deepEqual(found('xfrom"fs"; reimport"https"'), []);
  });
});
