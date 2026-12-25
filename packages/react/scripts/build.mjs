// Builds the package: tsc for JS and types, plus one concatenated stylesheet.
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'src');
const dist = join(root, 'dist');
rmSync(dist, { recursive: true, force: true });
mkdirSync(dist);

const tsc = createRequire(import.meta.url).resolve('typescript/bin/tsc');
execFileSync(process.execPath, [tsc, '-p', join(root, 'tsconfig.build.json')], {
    stdio: 'inherit',
});

const entry = readFileSync(join(src, 'styles.css'), 'utf8');
const css = entry.replace(
    /@import\s+['"](.+?)['"];\n?/g,
    (_, file) => readFileSync(join(src, file), 'utf8') + '\n',
);
writeFileSync(join(dist, 'styles.css'), css);

cpSync(join(src, 'styles/fonts.css'), join(dist, 'fonts.css'));
mkdirSync(join(dist, 'fonts'));
for (const file of readdirSync(join(src, 'fonts')))
    cpSync(join(src, 'fonts', file), join(dist, 'fonts', file));
for (const file of ['LICENSE', 'NOTICE', 'README.md'])
    cpSync(join(root, '../..', file), join(root, file));
