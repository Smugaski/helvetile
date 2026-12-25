'use client';
import {
    useContext,
    useRef,
    type HTMLAttributes,
    type ReactNode,
    type Ref,
    type RefObject,
} from 'react';
import {
    useDismiss,
    useFocusTrap,
    useModalIsolation,
    type DismissReason,
} from '../internal/overlay.js';
import { Portal } from '../internal/Portal.js';
import { usePosition, type Placement, type VirtualAnchor } from '../internal/position.js';
import { cx, useMergedRef } from '../internal/util.js';
import type { AnimationName } from '../motion/animations.js';
import { usePresence } from '../motion/Transition.js';
import { ThemeContext } from '../theme/context.js';
import type { Platform } from '../theme/createTheme.js';

/** Props for {@link Modal}. */
export interface ModalProps extends HTMLAttributes<HTMLDivElement> {
    open: boolean;
    onDismiss: (reason: DismissReason) => void;
    enter: AnimationName;
    exit: AnimationName;
    /** Pressing outside dismisses it. */
    light?: boolean;
    platform: Platform;
    scrimClass?: string;
    panelRef?: Ref<HTMLDivElement>;
    initialFocus?: RefObject<Element | null>;
    children?: ReactNode;
}

/** Shared base of every modal surface: portal, scrim, focus trap, isolation and animation. */
export function Modal(props: ModalProps) {
    const ref = useRef<HTMLDivElement>(null);
    const mounted = usePresence(props.open, ref, props.enter, props.exit);
    return mounted ? (
        <Portal>
            <ModalBody {...props} own={ref} />
        </Portal>
    ) : null;
}

/** Contents of a mounted modal. Kept apart so its hooks run once the portal exists. */
function ModalBody({
    own,
    open,
    onDismiss,
    enter: _enter,
    exit: _exit,
    light = true,
    platform,
    scrimClass,
    panelRef,
    initialFocus,
    className,
    children,
    ...rest
}: ModalProps & { own: RefObject<HTMLDivElement | null> }) {
    // Isolation comes first so its cleanup lifts `inert` before focus goes back.
    useModalIsolation(own, open);
    useFocusTrap(own, open, { initial: initialFocus });
    useDismiss({ open, onDismiss, refs: [own], light });
    const ref = useMergedRef(own, panelRef as never);
    return (
        <div
            className={cx('hv-scrim', scrimClass)}
            data-platform={platform}
            data-open={open ? '' : undefined}
        >
            <div
                role="dialog"
                aria-modal="true"
                {...rest}
                ref={ref}
                className={className}
                data-platform={platform}
            >
                {children}
            </div>
        </div>
    );
}

/** Props for {@link Popup}. */
export interface PopupProps extends HTMLAttributes<HTMLDivElement> {
    open: boolean;
    onDismiss: (reason: DismissReason) => void;
    anchorRef: RefObject<Element | VirtualAnchor | null>;
    placement?: Placement;
    matchWidth?: boolean;
    gap?: number;
    platform: Platform;
    /** Moves focus inside on open and returns it on close. */
    focus?: boolean;
    trap?: boolean;
    /** CSS positions the popup instead, for the phone forms. */
    unanchored?: boolean;
    scrim?: boolean;
    enter?: AnimationName;
    exit?: AnimationName;
    initialFocus?: RefObject<Element | null>;
    popupRef?: Ref<HTMLDivElement>;
    children?: ReactNode;
}

/** Shared base of non-modal popups beside an anchor. */
export function Popup(props: PopupProps) {
    const ref = useRef<HTMLDivElement>(null);
    const mounted = usePresence(
        props.open,
        ref,
        props.enter ?? 'showPopup',
        props.exit ?? 'hidePopup',
    );
    return mounted ? (
        <Portal>
            <PopupBody {...props} own={ref} />
        </Portal>
    ) : null;
}

/** Contents of a mounted popup. Kept apart so its hooks run once the portal exists. */
function PopupBody({
    own,
    open,
    onDismiss,
    anchorRef,
    placement,
    matchWidth,
    gap,
    platform,
    focus = true,
    trap = false,
    unanchored,
    scrim,
    enter: _e,
    exit: _x,
    initialFocus,
    popupRef,
    className,
    style,
    children,
    ...rest
}: PopupProps & { own: RefObject<HTMLDivElement | null> }) {
    const { dir } = useContext(ThemeContext);
    const pos = usePosition(anchorRef, own, {
        open: open && !unanchored,
        placement,
        matchWidth,
        gap,
        rtl: dir === 'rtl',
    });
    // While closing, keep the last measured spot instead of jumping to the corner.
    const last = useRef(pos.style);
    if (open) last.current = pos.style;
    useFocusTrap(own, open && focus, { trap, initial: initialFocus });
    useDismiss({ open, onDismiss, refs: [own, anchorRef as RefObject<Element | null>] });
    const ref = useMergedRef(own, popupRef as never);
    return (
        <>
            {scrim && <div className="hv-scrim hv-scrim-popup" data-open={open ? '' : undefined} />}
            <div
                {...rest}
                ref={ref}
                className={className}
                data-platform={platform}
                data-side={pos.side}
                style={{ ...(unanchored ? undefined : last.current), ...style }}
            >
                {children}
            </div>
        </>
    );
}
