import { cloneElement, type ReactElement, type Ref } from 'react';
import { useMergedRef } from './util.js';

/** An element that opens something and can take a ref. */
export type TriggerElement = ReactElement<Record<string, unknown>>;

/**
 * Clones a trigger element with extra props. Its own handlers run first and can call
 * `preventDefault` to stop ours, and its own ref still works.
 *
 * @param trigger - Element to clone.
 * @param props - Props to add.
 * @param ref - Ref to attach.
 * @returns The cloned element, or null without a trigger.
 */
export function useTrigger<T extends Element>(
    trigger: TriggerElement | undefined,
    props: Record<string, unknown>,
    ref: Ref<T>,
): ReactElement | null {
    // React 19 keeps ref in props; React 18 keeps it on the element.
    const own =
        trigger && (trigger.props.ref ?? Object.getOwnPropertyDescriptor(trigger, 'ref')?.value);
    const merged = useMergedRef<T>(ref as never, own as never);
    if (!trigger) return null;
    const out: Record<string, unknown> = { ...props, ref: merged };
    for (const [key, fn] of Object.entries(props)) {
        const given = trigger.props[key];
        if (typeof fn === 'function' && typeof given === 'function') {
            out[key] = (e: { defaultPrevented?: boolean }) => {
                given(e);
                if (!e?.defaultPrevented) fn(e);
            };
        }
    }
    return cloneElement(trigger, out);
}
