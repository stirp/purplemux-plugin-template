import { readFileSync, writeFileSync } from 'node:fs';

const read = (name) => readFileSync(new URL(name, import.meta.url), 'utf8');
const files = [
  { path: 'plugin.json', content: read('plugin.json') },
  { path: 'dist/webview.json', content: JSON.stringify({ formatVersion: 1, script: read('view.js'), styles: '' }) },
];

for (const { path, content } of files) {
  try {
    JSON.parse(content);
  } catch (error) {
    throw new SyntaxError(`${path}: ${error.message}`, { cause: error });
  }
}

writeFileSync(new URL('plugin-template.pmux', import.meta.url), JSON.stringify({ formatVersion: 1, files }, null, 2) + '\n');
