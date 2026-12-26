# Contributing

## Set up

You need Node 22 or later.

```sh
npm install
npm run dev     # documentation site with live examples
npm test        # unit tests
npm run check   # formatting, types, lint, unit tests and build
```

Browser tests run against the built site:

```sh
npx playwright install chromium
npm run build:docs
npm run e2e
```

To use a browser you already have, set `CHROMIUM` to its path.

The pictures in the README are mockups from `e2e/lab/pictures.tsx`. `e2e/lab/pictures.mjs` says how to draw them again.

## Layout

- `packages/react/src` is the library, with one folder for each family of components
- `apps/docs/src/examples` has one file per component. Each exported function is an example, and its JSDoc is the title and text
- `apps/docs/src/site/catalog.ts` lists the pages, keys and accessibility notes

## Adding a component

1. Give it a desktop and a phone form. A smaller desktop control is not a phone form.
2. Set `data-platform` on the root, and take colours only from the `--hv-*` variables.
3. Pass on `ref`, `className`, `style` and other attributes.
4. Give every prop a JSDoc line. The prop tables are made from them.
5. Test it with `itBehavesLikeAComponent`, which checks both forms and modes, server rendering and axe. Then test its keys.
6. Add an example file and a line in the catalog.

Words that people see or hear must be props, so they can be translated.

## Style

Four spaces, JSDoc on every exported name, and no new runtime dependencies. Prettier and ESLint check the rest.
