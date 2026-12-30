import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Script } from 'node:vm';
import './pack.mjs';

const text = readFileSync(new URL('plugin-template.pmux', import.meta.url), 'utf8');
const archive = JSON.parse(text);
const packageLimitBytes = 8 * 1024 * 1024;

function readEntry(path) {
  const file = archive.files.find((entry) => entry.path === path);
  assert.ok(file, `Missing ${path}`);
  assert.deepEqual(Object.keys(file).sort(), ['content', 'path']);
  assert.equal(typeof file.content, 'string');
  if (path === 'plugin.json') assert.ok(Buffer.byteLength(file.content) <= 32768);
  return JSON.parse(file.content);
}

test('packages the manifest and Webview as a version 1 archive', () => {
  assert.deepEqual(Object.keys(archive).sort(), ['files', 'formatVersion']);
  assert.equal(archive.formatVersion, 1);
  assert.ok(Buffer.byteLength(text) <= packageLimitBytes);
  assert.deepEqual(archive.files.map((file) => file.path).sort(), ['dist/webview.json', 'plugin.json']);
});

test('declares the Webview manifest and activates each view', () => {
  const manifest = readEntry('plugin.json');
  assert.deepEqual(Object.keys(manifest).sort(), [
    'activation', 'contributes', 'dependencies', 'engines', 'entry', 'id',
    'manifestVersion', 'name', 'permissions', 'platforms', 'version',
  ]);
  assert.equal(manifest.manifestVersion, 1);
  assert.match(manifest.id, /^(?!core\.|builtin\.)[a-z][a-z0-9-]*(?:\.[a-z][a-z0-9-]*)+$/);
  assert.match(manifest.version, /^\d+\.\d+\.\d+$/);
  assert.deepEqual(manifest.engines, { pluginApi: '~0.1.0', node: '>=24' });
  assert.deepEqual(manifest.entry, { webview: 'dist/webview.json' });
  const { views } = manifest.contributes;
  assert.ok(views.length >= 1 && views.length <= 8);
  for (const view of views) assert.equal(view.renderer, 'webview');
  assert.equal(new Set(views.map((view) => view.id)).size, views.length);
  assert.deepEqual(manifest.activation, views.map((view) => `onView:${view.id}`));
});

test('packs a self-contained Webview script and styles', () => {
  const webview = readEntry('dist/webview.json');
  assert.deepEqual(Object.keys(webview).sort(), ['formatVersion', 'script', 'styles']);
  assert.equal(webview.formatVersion, 1);
  const { script, styles } = webview;
  assert.match(script, /^\s*\(/);
  assert.match(script, /\)\s*;?\s*$/);
  assert.doesNotMatch(script, /\b(?:import|Worker|SharedWorker|require)\b/);
  assert.doesNotMatch(script, /https?:\/\//i);
  assert.doesNotMatch(styles.replace(/url\(\s*['"]?data:[^)]*\)/gi, ''), /@import|url\(\s*['"]?[^\s'"]/i);
  for (const [asset] of `${script}\n${styles}`.matchAll(/data:[^\s'"`)]*/gi)) {
    assert.ok(Buffer.byteLength(asset) <= packageLimitBytes / 4);
  }
  new Script(script);
});
