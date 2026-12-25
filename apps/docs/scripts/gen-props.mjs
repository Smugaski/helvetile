/**
 * Writes src/props.json from the library's types and JSDoc, for the docs' prop tables.
 * Reads every exported component and hook, its props, their defaults and descriptions.
 */
import { writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const here = dirname(fileURLToPath(import.meta.url));
const library = resolve(here, '../../../packages/react/src');
const entry = resolve(library, 'index.ts');
const program = ts.createProgram([entry], {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.NodeNext,
    moduleResolution: ts.ModuleResolutionKind.NodeNext,
    jsx: ts.JsxEmit.ReactJSX,
    strict: true,
    skipLibCheck: true,
});
const checker = program.getTypeChecker();

/** Turns a symbol's JSDoc into plain text. `{@link X}` becomes `X`. */
const text = (symbol) =>
    ts
        .displayPartsToString(symbol.getDocumentationComment(checker))
        .replace(/\{@link (\w+)\}/g, '$1')
        .replace(/\s*\n\s*/g, ' ')
        .trim();

/** Finds the value given to `name` in `const { name = value } = props`. */
function defaults(node) {
    const found = {};
    const visit = (child) => {
        if (
            ts.isBindingElement(child) &&
            child.initializer &&
            ts.isObjectBindingPattern(child.parent)
        ) {
            const name = (child.propertyName ?? child.name).getText();
            found[name] ??= child.initializer.getText();
        }
        ts.forEachChild(child, visit);
    };
    visit(node);
    return found;
}

/** The type as a reader would write it: without `undefined`, and with the names used in the source. */
function typeText(symbol, declaration) {
    if (declaration?.type)
        return declaration.type.getText().replace(/\s+/g, ' ').replace(/^\| /, '');
    const type = checker.getNonNullableType(checker.getTypeOfSymbol(symbol));
    return checker.typeToString(type, undefined, ts.TypeFormatFlags.NoTruncation);
}

const out = {};
const moduleSymbol = checker.getSymbolAtLocation(program.getSourceFile(entry));
const exported = new Map(checker.getExportsOfModule(moduleSymbol).map((s) => [s.name, s]));
for (const [name, alias] of exported) {
    const symbol = alias.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(alias) : alias;
    const props = exported.get(`${name}Props`);
    if (!/^[A-Z]/.test(name) || !props) continue;
    const target = props.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(props) : props;
    const values = symbol.valueDeclaration ? defaults(symbol.valueDeclaration) : {};
    const list = [];
    for (const prop of checker.getDeclaredTypeOfSymbol(target).getProperties()) {
        const declaration = prop.declarations?.find((d) =>
            d.getSourceFile().fileName.startsWith(library),
        );
        if (!declaration) continue; // an ordinary HTML attribute
        list.push({
            name: prop.name,
            type: typeText(prop, declaration),
            required: !(prop.flags & ts.SymbolFlags.Optional),
            default: values[prop.name],
            description: text(prop),
        });
    }
    out[name] = { description: text(symbol), props: list };
}
writeFileSync(resolve(here, '../src/props.json'), `${JSON.stringify(out, null, 4)}\n`);
const bare = Object.entries(out).flatMap(([name, c]) =>
    c.props.filter((p) => !p.description).map((p) => `${name}.${p.name}`),
);
console.log(
    `props.json: ${Object.keys(out).length} components, ${bare.length} props without a description`,
);
if (process.argv.includes('--list')) console.log(bare.join('\n'));
