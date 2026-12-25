import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';

const src = resolve(import.meta.dirname, '..');
const require = createRequire(import.meta.url);

/** The file behind an import such as `./Tile.js`. */
const locate = (from: string, spec: string) => {
    const base = join(dirname(from), spec.replace(/\.js$/, ''));
    return [`${base}.tsx`, `${base}.ts`].find(existsSync)!;
};

/**
 * Follows the imports a server component would run. Files marked `use client` stop the walk,
 * because React replaces them with references there.
 */
function serverFiles(entry: string) {
    const seen = new Map<string, string[]>();
    const visit = (file: string) => {
        if (seen.has(file)) return;
        const code = readFileSync(file, 'utf8');
        if (/^'use client'/.test(code)) return;
        const fromReact: string[] = [];
        seen.set(file, fromReact);
        for (const [, names = '', spec] of code.matchAll(
            /^(?:import|export) (?!type )([^;]*?)\s*from '([^']+)';/gm,
        )) {
            if (spec!.startsWith('.')) visit(locate(file, spec!));
            else if (spec === 'react')
                fromReact.push(
                    ...names
                        .replace(/[{}\s]+/g, ' ')
                        .split(',')
                        .map((name) => name.trim())
                        .filter((name) => name && !name.startsWith('type ')),
                );
            else fromReact.push(spec!);
        }
    };
    visit(entry);
    return seen;
}

it('can be imported from a React server component', () => {
    const react = dirname(require.resolve('react/package.json'));
    const allowed = Object.keys(
        require(join(react, 'cjs/react.react-server.production.js')) as object,
    );
    const files = serverFiles(join(src, 'index.ts'));
    // The walk has to have reached the functions that servers call.
    expect([...files.keys()].map((f) => f.slice(src.length + 1))).toEqual(
        expect.arrayContaining(['theme/createTheme.ts', 'theme/storage.ts', 'icons/glyphs.ts']),
    );
    const wrong = [...files].flatMap(([file, names]) =>
        names.filter((n) => !allowed.includes(n)).map((n) => `${file.slice(src.length + 1)}: ${n}`),
    );
    expect(wrong).toEqual([]);
});
