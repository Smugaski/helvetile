import { useCallback, useRef, type FocusEvent, type KeyboardEvent, type RefObject } from 'react';
import { useIsoLayoutEffect } from './util.js';

/** Options for {@link useRovingFocus}. */
export interface RovingOptions {
    orientation?: 'horizontal' | 'vertical' | 'both';
    loop?: boolean;
    /** Selector for the items inside the container. */
    items?: string;
    /** Item that owns the tab stop, such as the selected tab. Defaults to the last focused one. */
    current?: string;
    typeahead?: boolean;
    onMove?: (el: HTMLElement) => void;
}

const isRtl = (el: Element) => el.closest('[dir]')?.getAttribute('dir') === 'rtl';

/**
 * Gives a group of controls a single tab stop. Arrow keys, Home, End and typing move inside it.
 *
 * @param ref - Container of the controls.
 * @param options - Direction, looping, item selector and typeahead.
 * @returns Handlers for the container, and functions to move focus and list the items.
 */
export function useRovingFocus(ref: RefObject<HTMLElement | null>, options: RovingOptions = {}) {
    const {
        orientation = 'horizontal',
        loop = true,
        items: selector = '[data-roving]',
        current,
        typeahead = false,
        onMove,
    } = options;
    const active = useRef<HTMLElement | null>(null);
    const typed = useRef({ text: '', at: 0 });

    const list = useCallback(
        () =>
            [...(ref.current?.querySelectorAll<HTMLElement>(selector) ?? [])].filter(
                (el) => !el.matches(':disabled,[aria-disabled=true]'),
            ),
        [ref, selector],
    );

    useIsoLayoutEffect(() => {
        const items = list();
        const selected = current ? items.find((el) => el.matches(current)) : undefined;
        const stop =
            (document.activeElement && items.find((el) => el === document.activeElement)) ??
            selected ??
            (active.current && items.includes(active.current) ? active.current : items[0]);
        for (const el of items) el.tabIndex = el === stop ? 0 : -1;
    });

    const move = useCallback(
        (el: HTMLElement | undefined) => {
            if (!el) return;
            for (const other of list()) other.tabIndex = other === el ? 0 : -1;
            active.current = el;
            el.focus();
            onMove?.(el);
        },
        [list, onMove],
    );

    const onKeyDown = useCallback(
        (e: KeyboardEvent<HTMLElement>) => {
            if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
            const items = list();
            const index = items.findIndex((el) => el === document.activeElement);
            if (index < 0) return;
            const rtl = isRtl(e.currentTarget);
            const step = (by: number) => {
                const next = index + by;
                return loop ? items[(next + items.length) % items.length] : items[next];
            };
            const horizontal = orientation !== 'vertical';
            const vertical = orientation !== 'horizontal';
            let target: HTMLElement | undefined;
            if (e.key === 'Home') target = items[0];
            else if (e.key === 'End') target = items.at(-1);
            else if (horizontal && e.key === 'ArrowRight') target = step(rtl ? -1 : 1);
            else if (horizontal && e.key === 'ArrowLeft') target = step(rtl ? 1 : -1);
            else if (vertical && e.key === 'ArrowDown') target = step(1);
            else if (vertical && e.key === 'ArrowUp') target = step(-1);
            else if (typeahead && e.key.length === 1 && (e.key !== ' ' || typed.current.text)) {
                const now = Date.now();
                const text =
                    (now - typed.current.at > 700 ? '' : typed.current.text) + e.key.toLowerCase();
                typed.current = { text, at: now };
                const same = [...text].every((c) => c === text[0]);
                const query = same ? text[0]! : text;
                const from = same ? index + 1 : index;
                target = [...items.slice(from), ...items.slice(0, from)].find((el) =>
                    (el.dataset.text ?? el.textContent ?? '')
                        .trim()
                        .toLowerCase()
                        .startsWith(query),
                );
                if (!target) return;
            } else return;
            e.preventDefault();
            move(target);
        },
        [list, loop, orientation, typeahead, move],
    );

    const onFocus = useCallback(
        (e: FocusEvent<HTMLElement>) => {
            const items = list();
            const el = items.find((item) => item === e.target);
            if (!el) return;
            active.current = el;
            for (const other of items) other.tabIndex = other === el ? 0 : -1;
        },
        [list],
    );

    return { onKeyDown, onFocus, move, list };
}
