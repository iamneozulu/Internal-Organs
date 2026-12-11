import test from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = await Promise.all(
    entries.map((entry) => {
      const full = path.join(directory, entry.name);
      return entry.isDirectory() ? walk(full) : full;
    }),
  );
  return files.flat();
}

const importLines = (source) =>
  [...source.matchAll(/^\s*import\s[^\n]*$/gm)].map((match) => match[0].trim());

const rel = (file) => path.relative(root, file);

test('*.data.js files are pure data with no imports', async () => {
  const dataFiles = (await walk(path.join(root, 'src'))).filter((file) => file.endsWith('.data.js'));
  assert.ok(dataFiles.length >= 2, 'expected at least the organ and vessel registries');

  for (const file of dataFiles) {
    const source = await readFile(file, 'utf8');
    assert.deepEqual(importLines(source), [], `${rel(file)} must not import anything`);
  }
});

test('simulation is pure and self-contained', async () => {
  const files = await walk(path.join(root, 'src/simulation'));
  assert.ok(files.length >= 4);

  for (const file of files) {
    const source = await readFile(file, 'utf8');
    const name = rel(file);

    for (const line of importLines(source)) {
      assert.match(line, /from '\.\//, `${name} imports outside simulation/: ${line}`);
    }

    assert.doesNotMatch(
      source,
      /\b(document|window|localStorage|requestAnimationFrame|performance)\b/,
      `${name} must stay free of browser globals`,
    );
  }
});

test('the package is an ESM project with the expected scripts', async () => {
  const pkg = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));
  assert.equal(pkg.type, 'module');
  assert.equal(pkg.scripts.test, 'node --test');
  assert.ok(pkg.scripts.dev && pkg.scripts.build && pkg.scripts.preview);
});
