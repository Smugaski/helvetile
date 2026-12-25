import { lazy, type ComponentType } from 'react';

type Module = Record<string, ComponentType>;
const modules = import.meta.glob<Module>('../examples/*.tsx');
const sources = import.meta.glob<string>('../examples/*.tsx', { query: '?raw', import: 'default' });

/** One runnable example. */
export interface ExampleInfo {
    id: string;
    title: string;
    text: string;
    /** The example as a complete file that can be pasted into an app. */
    source: string;
    Component: ComponentType;
}

/** Keeps only the names the snippet uses, and drops import lines that end up empty. */
function neededImports(imports: string, body: string): string {
    const lines = [...imports.matchAll(/import (type )?\{([^}]*)\} from '([^']+)';/g)].map(
        ([, type = '', names, from]) => {
            const used = names!
                .split(',')
                .map((n) => n.trim())
                .filter((n) => n && new RegExp(`\\b${n.replace(/^type /, '')}\\b`).test(body));
            if (!used.length) return '';
            const line = `import ${type}{ ${used.join(', ')} } from '${from}';`;
            return line.length <= 90
                ? line
                : `import ${type}{\n    ${used.join(',\n    ')},\n} from '${from}';`;
        },
    );
    return lines.filter(Boolean).join('\n');
}

/**
 * Reads an example file. Each exported function is one example: the first sentence of its JSDoc is
 * the title and the rest is the text. The code shown is the code that runs.
 */
function parse(source: string, components: Module): ExampleInfo[] {
    const [head = ''] = source.split(/\n(?=\/\*\*|const|function|export|interface|type )/, 1);
    const blocks = source
        .slice(head.length)
        .trim()
        .split(/\n(?=\/\*\*)/);
    const shared: { name: string; code: string }[] = [];
    const examples: ExampleInfo[] = [];
    for (const block of blocks) {
        const match = /^\/\*\*([\s\S]*?)\*\/\s*([\s\S]*)$/.exec(block);
        if (!match) continue;
        const code = match[2]!.trim();
        const id = /^export function (\w+)/.exec(code)?.[1];
        if (!id) {
            shared.push({ name: /(?:const|function|interface|type) (\w+)/.exec(code)![1]!, code });
            continue;
        }
        const doc = match[1]!.replace(/\s*\n\s*\*\s*/g, ' ').trim();
        const [, title = doc, text = ''] = /^(.*?)\.(?:\s+(.*))?$/.exec(doc) ?? [];
        // Data shared between examples is included wherever it is used.
        let body = code;
        for (const part of [...shared].reverse())
            if (new RegExp(`\\b${part.name}\\b`).test(body)) body = `${part.code}\n\n${body}`;
        const imports = neededImports(head, body);
        const full = `${imports}\n\n${body}`;
        examples.push({ id, title, text, source: full, Component: components[id]! });
    }
    return examples;
}

const cache = new Map<string, Promise<ExampleInfo[]>>();

/** Loads the examples of one component. */
export function loadExamples(name: string): Promise<ExampleInfo[]> {
    const file = `../examples/${name}.tsx`;
    let found = cache.get(name);
    if (!found) {
        found = modules[file]
            ? Promise.all([sources[file]!(), modules[file]!()]).then(([s, m]) => parse(s, m))
            : Promise.resolve([]);
        cache.set(name, found);
    }
    return found;
}

/** Names of the components that have an example file. */
export const exampleNames = Object.keys(modules).map((f) => /(\w+)\.tsx$/.exec(f)![1]!);

/** One example on its own, for the phone frame. */
export const loneExample = (name: string, id: string) =>
    lazy(async () => {
        const list = await loadExamples(name);
        return { default: list.find((e) => e.id === id)?.Component ?? (() => 'Not found') };
    });
