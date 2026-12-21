import { cp, mkdir, readdir } from 'node:fs/promises';
await mkdir('dist', { recursive: true });
for (const entry of await readdir('.', { withFileTypes: true })) {
  if (['assets', 'data'].includes(entry.name) || /\.(html|xml|txt|ico)$/.test(entry.name)) {
    await cp(entry.name, 'dist/' + entry.name, { recursive: true });
  }
}
