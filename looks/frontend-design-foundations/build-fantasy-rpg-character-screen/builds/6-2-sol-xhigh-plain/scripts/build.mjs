import { cp, mkdir } from 'node:fs/promises';

const output = new URL('../dist/', import.meta.url);
await mkdir(output, { recursive: true });
for (const entry of ['index.html', 'styles.css', 'app.js', 'assets']) {
  await cp(new URL('../' + entry, import.meta.url), new URL(entry, output), { recursive: true });
}
