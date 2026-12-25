import {
    useCallback,
    useEffect,
    useId,
    useLayoutEffect,
    useRef,
    useState,
    type ForwardedRef,
    type RefCallback,
} from 'react';
import type { PlatformSetting } from '../theme/createTheme.js';

/** Props shared by every component with two forms. */
export interface BaseProps {
    /** Forces this component's desktop or phone form. Defaults to the provider's. */
    platform?: PlatformSetting;
}

/**
 * Joins class names, skipping empty ones.
 *
 * @param parts - Class names or falsy values.
 * @returns One class string.
 */
export const cx = (...parts: unknown[]) => parts.filter(Boolean).join(' ');
/**
 * Limits a number to a range.
 *
 * @param v - Number to limit.
 * @param min - Lowest result.
 * @param max - Highest result.
 * @returns The number, or the nearer end of the range.
 */
export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
/**
 * Tells whether an element reads right to left, by the nearest `dir` attribute.
 *
 * @param el - Element to look from.
 * @returns True for right to left.
 */
export const isRtl = (el: Element | null | undefined) =>
    el?.closest('[dir]')?.getAttribute('dir') === 'rtl';

/** `useLayoutEffect` in the browser, and a silent `useEffect` on the server. */
export const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/**
 * Turns a flag into a boolean data attribute: `data-open={on(open)}` renders only when true.
 *
 * @param flag - Any value, read as a boolean.
 * @returns An empty string or undefined.
 */
export const on = (flag: unknown) => (flag ? '' : undefined);

/**
 * Wraps a function so its identity never changes but it always runs the latest version.
 *
 * @param fn - Function to wrap.
 * @returns A stable function.
 */
export function useEvent<A extends unknown[], R>(
    fn: ((...args: A) => R) | undefined,
): (...args: A) => R | undefined {
    const latest = useRef(fn);
    useIsoLayoutEffect(() => {
        latest.current = fn;
    });
    return useCallback((...args: A) => latest.current?.(...args), []);
}

/**
 * State that is controlled by the parent when `value` is given, and kept here otherwise.
 *
 * @param value - Controlled value.
 * @param defaultValue - Starting value when uncontrolled.
 * @param onChange - Called on every change, in both cases.
 * @returns The current value and a setter.
 */
export function useControlled<T, A extends unknown[] = []>(
    value: T | undefined,
    defaultValue: T,
    onChange?: (value: T, ...rest: A) => void,
): [T, (value: T, ...rest: A) => void] {
    const [inner, setInner] = useState(defaultValue);
    const controlled = value !== undefined;
    const notify = useEvent(onChange);
    const set = useCallback(
        (next: T, ...rest: A) => {
            if (!controlled) setInner(next);
            notify(next, ...rest);
        },
        [controlled, notify],
    );
    return [controlled ? value : inner, set];
}

/**
 * Combines several refs into one.
 *
 * @param refs - Ref objects, ref callbacks or nothing.
 * @returns A ref callback that updates all of them.
 */
export function useMergedRef<T>(...refs: (ForwardedRef<T> | undefined)[]): RefCallback<T> {
    return useCallback((node: T | null) => {
        for (const ref of refs) {
            if (typeof ref === 'function') ref(node);
            else if (ref) ref.current = node;
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps -- the refs themselves are the dependencies
    }, refs);
}

/**
 * Creates an id that is safe in CSS selectors and ARIA attributes.
 *
 * @param given - An id from the caller, used as it is.
 * @returns The id.
 */
export function useDomId(given?: string): string {
    const id = useId();
    return given ?? 'hv' + id.replace(/[^\w-]/g, '');
}

/**
 * Runs a callback when the form around an element is reset.
 *
 * @param ref - Element inside the form.
 * @param reset - Restores the component's default value.
 */
export function useFormReset(ref: { current: Element | null }, reset: () => void): void {
    const run = useEvent(reset);
    useEffect(() => {
        const form = ref.current?.closest('form');
        if (!form) return;
        const handler = () => run();
        form.addEventListener('reset', handler);
        return () => form.removeEventListener('reset', handler);
    }, [ref, run]);
}

/**
 * Watches an element's size. Without `ResizeObserver`, as in jsdom, it does nothing.
 *
 * @param el - Element to watch.
 * @param changed - Called when the size changes.
 * @returns Stops watching.
 */
export function observeSize(el: Element | null, changed: () => void): () => void {
    if (!el || typeof ResizeObserver === 'undefined') return () => {};
    const observer = new ResizeObserver(changed);
    observer.observe(el);
    return () => observer.disconnect();
}

/**
 * Focuses a clicked control. Safari does not do it by itself, and overlays return focus to the
 * control that had it when they opened.
 *
 * @param e - The click.
 */
export function focusClicked(e: { currentTarget: EventTarget & Element }) {
    const el = e.currentTarget as HTMLElement;
    if (!el.contains(document.activeElement)) el.focus({ preventScroll: true });
}
