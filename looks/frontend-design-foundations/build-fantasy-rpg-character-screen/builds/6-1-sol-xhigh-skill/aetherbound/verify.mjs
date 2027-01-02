import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('./', import.meta.url));
for (const file of ['dist/index.html', 'dist/style.css', 'dist/app.js', 'dist/assets/caelan.png', 'dist/assets/companions.png']) {
  if (!fs.statSync(root + file).size) throw new Error(`Missing or empty file: ${file}`);
}
execFileSync(process.execPath, ['--check', root + 'dist/app.js']);
execFileSync(process.execPath, ['--check', root + 'server.mjs']);
const html = fs.readFileSync(root + 'dist/index.html', 'utf8');
for (const reference of html.matchAll(/(?:src|href)="\.\/([^"#]+)"/g)) {
  if (!fs.existsSync(root + 'dist/' + reference[1])) throw new Error(`Broken local reference: ${reference[1]}`);
}
console.log('Static assets, local references, and JavaScript syntax verified. No build dependencies required.');
