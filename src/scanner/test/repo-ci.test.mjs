import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const read = (p) => readFile(root + p, 'utf8');
const PINS = {
  'actions/checkout': '3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1',
  'actions/setup-node': '8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0',
};

test('every checkout and setup-node step pins the v7 commit', async () => {
  let seen = 0;
  for (const file of ['.github/workflows/ravintio.yml', '.github/workflows/test.yml']) {
    for (const [, action, ref] of (await read(file)).matchAll(/uses:\s*([\w.-]+\/[\w.-]+)@(.+)/g)) {
      assert.match(ref, /^[0-9a-f]{40} # v\d/, `${file}: ${action}`);
      if (PINS[action]) {
        assert.equal(ref.trim(), PINS[action], `${file}: ${action}`);
        seen += 1;
      }
    }
  }
  assert.equal(seen, 8);
});

test('CODEOWNERS assigns every path to the code owner', async () => {
  const lines = (await read('.github/CODEOWNERS')).split('\n').filter((l) => l.trim() && !l.startsWith('#'));
  assert.deepEqual(lines, ['* @martinjmayer']);
});
