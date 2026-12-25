import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach } from 'vitest';
import { setViewport } from './harness.js';

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
beforeEach(() => {
    setViewport({ width: 1024, light: false, reduced: false });
    localStorage.clear();
});
afterEach(cleanup);
