import { access, readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';

const prefix = (process.argv[2] || '').replace(/\/$/, '');
const pages = ['', '/proyectos', '/sobre-mi', '/enlaces'];

for (const page of pages) {
  const html = await readFile(
    join('dist', page.slice(1), 'index.html'),
    'utf8',
  );
  const references = [...html.matchAll(/(?:href|src)="(\/[^\"]*)"/g)];

  for (const [, reference] of references) {
    const pathname = reference.split(/[?#]/)[0];
    if (prefix && pathname !== prefix && !pathname.startsWith(`${prefix}/`)) {
      throw new Error(
        `${page || '/'} contains an unprefixed URL: ${reference}`,
      );
    }
    const relative = decodeURIComponent(pathname.slice(prefix.length)).replace(
      /^\/+/,
      '',
    );
    const file = extname(relative)
      ? join('dist', relative)
      : join('dist', relative, 'index.html');
    await access(file);
  }
  console.log(`${page || '/'}: ${references.length} references verified`);
}

for (const asset of ['hand.svg', 'figure.svg']) {
  await access(join('dist', asset));
}
