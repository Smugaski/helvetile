import js from '@eslint/js';
import jsdoc from 'eslint-plugin-jsdoc';
import hooks from 'eslint-plugin-react-hooks';
import ts from 'typescript-eslint';

export default ts.config(
    {
        ignores: [
            '**/dist/**',
            '**/node_modules/**',
            '**/generated/**',
            'docs/**',
            '**/test-results/**',
        ],
    },
    js.configs.recommended,
    ...ts.configs.recommended,
    {
        plugins: { 'react-hooks': hooks },
        rules: {
            'one-var': ['error', 'never'],
            'no-nested-ternary': 'error',
            'react-hooks/rules-of-hooks': 'error',
            'react-hooks/exhaustive-deps': 'error',
            '@typescript-eslint/no-unused-vars': [
                'error',
                { argsIgnorePattern: '^_', varsIgnorePattern: '^_', ignoreRestSiblings: true },
            ],
        },
    },
    {
        files: ['**/*.mjs', '**/*.js'],
        languageOptions: { globals: { process: 'readonly', console: 'readonly', URL: 'readonly' } },
    },
    {
        files: ['packages/react/src/**/*.{ts,tsx}'],
        ignores: ['**/*.test.tsx', '**/test/**', '**/icons/glyphs.ts'],
        plugins: { jsdoc },
        settings: { jsdoc: { mode: 'typescript' } },
        rules: {
            'jsdoc/require-jsdoc': [
                'error',
                {
                    require: { FunctionDeclaration: true },
                    contexts: [
                        'ExportNamedDeclaration > VariableDeclaration',
                        'ExportNamedDeclaration > TSInterfaceDeclaration',
                        'ExportNamedDeclaration > TSTypeAliasDeclaration',
                    ],
                },
            ],
            'jsdoc/require-description': ['error', { contexts: ['any'] }],
            'jsdoc/require-param-description': 'error',
            'jsdoc/check-param-names': ['error', { checkDestructured: false }],
            'jsdoc/require-returns-description': 'error',
            'jsdoc/no-types': 'error',
        },
    },
    {
        // Components document their props on the props interface, so only plain functions list parameters.
        files: ['packages/react/src/**/*.ts'],
        ignores: ['**/test/**', '**/icons/glyphs.ts'],
        rules: {
            'jsdoc/require-returns': 'error',
            'jsdoc/require-param': [
                'error',
                { checkDestructured: false, checkDestructuredRoots: false },
            ],
        },
    },
);
