'use client';
import {
    cloneElement,
    forwardRef,
    useRef,
    useState,
    type HTMLAttributes,
    type ReactElement,
    type ReactNode,
    type Ref,
    type RefObject,
} from 'react';
import { cx, useIsoLayoutEffect, useMergedRef } from '../internal/util.js';
import { play, type AnimationName } from './animations.js';

/** Keeps an element mounted until its exit animation has finished. */
export function usePresence(
    open: boolean,
    ref: RefObject<Element | null>,
    enter: AnimationName | null,
    exit: AnimationName | null,
    appear = true,
): boolean {
    const [mounted, setMounted] = useState(open);
    const first = useRef(true);
    if (open && !mounted) setMounted(true);
    const names = useRef({ enter, exit });
    names.current = { enter, exit };
    useIsoLayoutEffect(() => {
        const skip = first.current && !appear;
        first.current = false;
        const el = ref.current;
        if (!mounted) return;
        const name = open ? names.current.enter : names.current.exit;
        const running = el && name && !skip ? play(el, name) : null;
        if (open) return () => running?.forEach((a) => a.cancel());
        if (!running) {
            setMounted(false);
            return;
        }
        let live = true;
        void Promise.allSettled(running.map((a) => a.finished)).then(() => {
            if (live) setMounted(false);
        });
        return () => {
            live = false;
            running.forEach((a) => a.cancel());
        };
    }, [open, mounted]);
    return mounted;
}

/** Props for {@link Transition}. */
export interface TransitionProps {
    /** Whether the child is shown. */
    in: boolean;
    /** Animation when it appears. */
    enter?: AnimationName;
    /** Animation when it leaves. The child is unmounted afterwards. */
    exit?: AnimationName;
    /** Animate on first render too. */
    appear?: boolean;
    /** One element that accepts a ref. */
    children: ReactElement<{ ref?: Ref<Element> }>;
}

/** Animates one element in and out with a Metro animation. */
export function Transition({
    in: open,
    enter = 'enterContent',
    exit = 'exitContent',
    appear = true,
    children,
}: TransitionProps) {
    const own = useRef<Element | null>(null);
    const mounted = usePresence(open, own, enter, exit, appear);
    // React 19 keeps ref in props; React 18 keeps it on the element.
    const childRef =
        children.props.ref ??
        (Object.getOwnPropertyDescriptor(children, 'ref')?.value as Ref<Element> | undefined);
    const ref = useMergedRef<Element>(own, childRef as never);
    return mounted ? cloneElement(children, { ref }) : null;
}

/** Props for {@link PageTransition}. */
export interface PageTransitionProps extends HTMLAttributes<HTMLDivElement> {
    /** Changing this value plays the transition, for example the current route. */
    transitionKey: string | number;
    /** Entrance animation. */
    name?: AnimationName;
    /** Animates each direct child in turn rather than the page as a whole. */
    stagger?: boolean;
    /** Animate on first render too. */
    appear?: boolean;
    children?: ReactNode;
}

/** Plays a page entrance whenever `transitionKey` changes. */
export const PageTransition = forwardRef<HTMLDivElement, PageTransitionProps>(
    function PageTransition(
        {
            transitionKey,
            name = 'enterPage',
            stagger = false,
            appear = true,
            className,
            children,
            ...rest
        },
        ref,
    ) {
        const own = useRef<HTMLDivElement>(null);
        const first = useRef(true);
        useIsoLayoutEffect(() => {
            const skip = first.current && !appear;
            first.current = false;
            if (skip || !own.current) return;
            const targets = stagger ? [...own.current.children] : [own.current];
            const running = targets.flatMap((el, index) => play(el, name, { index }) ?? []);
            return () => running.forEach((a) => a.cancel());
        }, [transitionKey]);
        return (
            <div
                {...rest}
                ref={useMergedRef(own, ref)}
                className={cx('hv-page-transition', className)}
            >
                {children}
            </div>
        );
    },
);
