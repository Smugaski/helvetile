import { useEffect, useRef, type RefObject } from 'react';
import { useEvent, useIsoLayoutEffect } from './util.js';

type ElRef = RefObject<Element | null>;
/** One open overlay. */
interface Layer {
    refs: ElRef[];
    light: boolean;
    dismiss: (reason: DismissReason) => void;
}
/** What closed an overlay. */
export type DismissReason = 'escape' | 'outside';
const stack: Layer[] = [];

/**
 * Closes the topmost layer on Escape.
 *
 * @param e - The key press.
 */
function onKeyDown(e: KeyboardEvent) {
    if (e.key !== 'Escape' || e.defaultPrevented || e.isComposing) return;
    const top = stack.at(-1);
    if (!top) return;
    e.preventDefault();
    top.dismiss('escape');
}

/**
 * Light dismiss: closes layers from the top down until one contains the target or is modal.
 *
 * @param e - The pointer press.
 */
function onPointerDown(e: Event) {
    const path = e.composedPath();
    // Toasts float above everything and belong to none of the layers.
    if (path.some((el) => el instanceof Element && el.hasAttribute('data-hv-live'))) return;
    for (const layer of [...stack].reverse()) {
        if (layer.refs.some((r) => r.current && path.includes(r.current))) return;
        if (!layer.light) return;
        layer.dismiss('outside');
    }
}

/**
 * Puts an open overlay on the shared stack, so Escape only ever closes the topmost one.
 *
 * @param options - Whether it is open, what to do when dismissed, the elements that count as
 * inside, and whether a press outside dismisses it.
 */
export function useDismiss({
    open,
    onDismiss,
    refs,
    light = true,
}: {
    open: boolean;
    onDismiss: (reason: DismissReason) => void;
    refs: ElRef[];
    light?: boolean;
}) {
    const dismiss = useEvent(onDismiss);
    useEffect(() => {
        if (!open) return;
        const layer: Layer = { refs, light, dismiss };
        if (!stack.length) {
            document.addEventListener('keydown', onKeyDown);
            document.addEventListener('pointerdown', onPointerDown, true);
        }
        stack.push(layer);
        return () => {
            stack.splice(stack.indexOf(layer), 1);
            if (!stack.length) {
                document.removeEventListener('keydown', onKeyDown);
                document.removeEventListener('pointerdown', onPointerDown, true);
            }
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, light, dismiss]);
}

const FOCUSABLE =
    'a[href],button,input:not([type=hidden]),select,textarea,summary,[tabindex],audio[controls],video[controls],[contenteditable=true]';

/**
 * Lists the elements inside a root that Tab would reach.
 *
 * @param root - Element to search.
 * @returns Focusable elements in document order.
 */
export function focusables(root: Element): HTMLElement[] {
    const found = [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
        (el) =>
            el.tabIndex >= 0 &&
            !el.matches(':disabled') &&
            !el.closest('[inert],[hidden]') &&
            (typeof el.checkVisibility !== 'function' ||
                el.checkVisibility({ visibilityProperty: true })),
    );
    // Tab stops once per radio group: at the chosen option, or at an end when there is none.
    return found.filter((el) => {
        if (!isRadio(el) || el.checked || el === document.activeElement) return true;
        const group = found.filter((o) => isRadio(o) && o.name === el.name && o.form === el.form);
        return !group.some((o) => (o as HTMLInputElement).checked || o === document.activeElement);
    });
}

const isRadio = (el: Element): el is HTMLInputElement =>
    el instanceof HTMLInputElement && el.type === 'radio' && el.name !== '';

/** Open overlays, with the elements to give focus back to, best first. */
const traps = new Map<Element, HTMLElement[]>();

/**
 * Lists where focus can return to. When the element with focus sits in another overlay, such as
 * a menu that is about to close, that overlay's own way back comes after it.
 *
 * @returns Elements to try, best first.
 */
function wayBack(): HTMLElement[] {
    const now = document.activeElement as HTMLElement | null;
    if (!now || now === document.body) return [];
    const outer = [...traps].reverse().find(([node]) => node.contains(now));
    return [now, ...(outer?.[1] ?? [])];
}

/**
 * While active, moves focus inside, keeps Tab inside, and gives focus back afterwards.
 *
 * @param ref - Element to keep focus in.
 * @param active - Whether it is open.
 * @param options - `trap: false` lets Tab leave; `initial` picks the first element to focus.
 */
export function useFocusTrap(
    ref: ElRef,
    active: boolean,
    { trap = true, initial }: { trap?: boolean; initial?: ElRef } = {},
) {
    const restore = useRef<(() => void) | null>(null);
    // Read while rendering, because `autoFocus` moves focus before any effect runs.
    const earlier = useRef<HTMLElement[]>([]);
    const wasActive = useRef(false);
    if (active && !wasActive.current && typeof document !== 'undefined')
        earlier.current = wayBack();
    useIsoLayoutEffect(() => {
        const node = ref.current as HTMLElement | null;
        // React restores focus to the closing overlay while it commits, so a restore made during
        // cleanup is repeated here if the overlay is still mounted for its exit animation.
        restore.current?.();
        restore.current = null;
        wasActive.current = active;
        if (!active || !node) return;
        const inside = node.contains(document.activeElement);
        const back = inside ? earlier.current : wayBack();
        traps.set(node, back);
        if (!inside) {
            const target =
                (initial?.current as HTMLElement | null) ??
                node.querySelector<HTMLElement>('[data-autofocus],[autofocus]') ??
                focusables(node)[0] ??
                node;
            if (target === node && !node.hasAttribute('tabindex')) node.tabIndex = -1;
            target.focus({ preventScroll: true });
        }
        const onKey = (e: KeyboardEvent) => {
            if (e.key !== 'Tab' || !trap) return;
            const items = focusables(node);
            const first = items[0];
            const last = items.at(-1);
            if (!first || !last) return e.preventDefault();
            const at = document.activeElement;
            if (e.shiftKey ? at === first || at === node : at === last) {
                e.preventDefault();
                (e.shiftKey ? last : first).focus();
            }
        };
        node.addEventListener('keydown', onKey);
        const giveBack = () => {
            const now = document.activeElement;
            // Leave focus alone if the person has already moved it somewhere else.
            const ours = !now || now === document.body || node.contains(now) || !now.isConnected;
            if (ours) back.find((el) => el.isConnected)?.focus({ preventScroll: true });
        };
        return () => {
            node.removeEventListener('keydown', onKey);
            traps.delete(node);
            giveBack();
            restore.current = giveBack;
        };
    }, [active, trap]);
}

const inertCounts = new Map<Element, number>();
let scrollLocks = 0;
let restoreScroll = { overflow: '', padding: '' };

/**
 * While active, makes everything outside a modal inert and stops the page behind it scrolling.
 *
 * @param ref - The modal element.
 * @param active - Whether it is open.
 */
export function useModalIsolation(ref: ElRef, active: boolean) {
    useIsoLayoutEffect(() => {
        if (!active || !ref.current) return;
        const own = ref.current;
        const others = [...document.body.children].filter(
            (el) =>
                !el.contains(own) &&
                !el.hasAttribute('data-hv-live') &&
                !/^(SCRIPT|STYLE|LINK)$/.test(el.tagName) &&
                (inertCounts.has(el) || !el.hasAttribute('inert')),
        );
        for (const el of others) {
            inertCounts.set(el, (inertCounts.get(el) ?? 0) + 1);
            el.setAttribute('inert', '');
        }
        const { style } = document.body;
        if (scrollLocks++ === 0) {
            restoreScroll = { overflow: style.overflow, padding: style.paddingInlineEnd };
            const bar = window.innerWidth - document.documentElement.clientWidth;
            style.overflow = 'hidden';
            if (bar > 0 && document.documentElement.clientWidth > 0)
                style.paddingInlineEnd = `${bar}px`;
        }
        return () => {
            for (const el of others) {
                const left = (inertCounts.get(el) ?? 1) - 1;
                if (left) inertCounts.set(el, left);
                else {
                    inertCounts.delete(el);
                    el.removeAttribute('inert');
                }
            }
            if (--scrollLocks === 0) {
                style.overflow = restoreScroll.overflow;
                style.paddingInlineEnd = restoreScroll.padding;
            }
        };
    }, [active, ref]);
}
