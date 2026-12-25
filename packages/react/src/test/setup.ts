import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';
import { setViewport } from './harness.js';

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
class Observer {
    observe() {}
    unobserve() {}
    disconnect() {}
}
vi.stubGlobal('ResizeObserver', Observer);
vi.stubGlobal('IntersectionObserver', Observer);
Element.prototype.scrollIntoView ??= () => {};
Element.prototype.setPointerCapture ??= () => {};
Element.prototype.releasePointerCapture ??= () => {};
Element.prototype.scrollTo ??= (() => {}) as typeof Element.prototype.scrollTo;
beforeEach(() => {
    setViewport({ width: 1024, light: false, reduced: false });
    localStorage.clear();
});
afterEach(cleanup);
