'use client';
import {
    useEffect,
    useRef,
    useState,
    type MouseEvent,
    type PointerEvent,
    type ReactNode,
} from 'react';
import type { Placement } from '../internal/position.js';
import { useTrigger, type TriggerElement } from '../internal/trigger.js';
import { cx, focusClicked, useControlled, useDomId, type BaseProps } from '../internal/util.js';
import { useComponentProps, usePlatform } from '../theme/context.js';
import { Popup } from './base.js';

/** Props for {@link Flyout}. */
export interface FlyoutProps extends BaseProps {
    /** The control that opens the flyout. It must accept a ref. */
    trigger: TriggerElement;
    /** Accessible name of the flyout. */
    label: string;
    /** Whether it is open, when you control it. */
    open?: boolean;
    /** Whether it starts open. */
    defaultOpen?: boolean;
    /** Called when it opens or closes. */
    onOpenChange?: (open: boolean) => void;
    /** Preferred side and alignment. */
    placement?: Placement;
    /** Extra class for the surface. */
    className?: string;
    /** Content, or a function that receives a `close` callback. */
    children?: ReactNode | ((close: () => void) => ReactNode);
}

/** A light-dismiss popup for a small task. On phones it drops from the top edge at full width. */
export function Flyout(props: FlyoutProps) {
    const {
        trigger,
        label,
        open: openProp,
        defaultOpen = false,
        onOpenChange,
        placement = 'top',
        platform: platformProp,
        className,
        children,
    } = useComponentProps('Flyout', props);
    const platform = usePlatform(platformProp);
    const [open, setOpen] = useControlled(openProp, defaultOpen, onOpenChange);
    const anchor = useRef<HTMLElement>(null);
    const id = useDomId();
    const phone = platform === 'phone';
    const el = useTrigger<HTMLElement>(
        trigger,
        {
            'aria-haspopup': 'dialog',
            'aria-expanded': open,
            'aria-controls': open ? id : undefined,
            onClick: (e: MouseEvent) => {
                focusClicked(e);
                setOpen(!open);
            },
        },
        anchor,
    );
    return (
        <>
            {el}
            <Popup
                id={id}
                role="dialog"
                aria-label={label}
                open={open}
                onDismiss={() => setOpen(false)}
                anchorRef={anchor}
                placement={placement}
                platform={platform}
                trap
                unanchored={phone}
                scrim={phone}
                enter={phone ? 'edgeInTop' : undefined}
                exit={phone ? 'edgeOutTop' : undefined}
                className={cx('hv-flyout', className)}
            >
                {typeof children === 'function' ? children(() => setOpen(false)) : children}
            </Popup>
        </>
    );
}

/** Props for {@link Tooltip}. */
export interface TooltipProps extends BaseProps {
    /** Short text that describes the control. */
    content: ReactNode;
    /** One element that accepts a ref. */
    children: TriggerElement;
    /** Preferred side. */
    placement?: Placement;
    /** Milliseconds of hovering before it shows. Keyboard focus shows it at once. */
    delay?: number;
}

/** A hint on hover, keyboard focus, or press and hold. Never the only place for vital information. */
export function Tooltip(props: TooltipProps) {
    const {
        content,
        children,
        placement = 'top',
        delay = 500,
        platform: platformProp,
    } = useComponentProps('Tooltip', props);
    const platform = usePlatform(platformProp);
    const [open, setOpen] = useState(false);
    const anchor = useRef<HTMLElement>(null);
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
    const id = useDomId();
    useEffect(() => () => clearTimeout(timer.current), []);
    const after = (ms: number, next: boolean) => {
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setOpen(next), ms);
    };
    const now = (next: boolean) => {
        clearTimeout(timer.current);
        setOpen(next);
    };
    const el = useTrigger<HTMLElement>(
        children,
        {
            'aria-describedby': open
                ? cx(children.props['aria-describedby'] as string, id)
                : children.props['aria-describedby'],
            onPointerEnter: (e: PointerEvent) => {
                if (e.pointerType === 'mouse') after(delay, true);
            },
            onPointerLeave: (e: PointerEvent) => {
                if (e.pointerType === 'mouse') after(120, false);
                // Lifting a finger also counts as leaving. A tooltip on show has its own timer by then.
                else if (!open) clearTimeout(timer.current);
            },
            onPointerCancel: () => {
                if (open) after(1500, false);
                else clearTimeout(timer.current);
            },
            onPointerDown: (e: PointerEvent) => {
                if (e.pointerType === 'mouse') now(false);
                else after(500, true);
            },
            onPointerUp: (e: PointerEvent) => {
                if (e.pointerType !== 'mouse') {
                    if (open) after(1500, false);
                    else clearTimeout(timer.current);
                }
            },
            onFocus: (e: { currentTarget: Element }) => {
                if (e.currentTarget.matches(':focus-visible')) now(true);
            },
            onBlur: () => now(false),
        },
        anchor,
    );
    return (
        <>
            {el}
            <Popup
                id={id}
                role="tooltip"
                open={open}
                onDismiss={() => now(false)}
                anchorRef={anchor}
                placement={placement}
                platform={platform}
                focus={false}
                enter="fadeIn"
                exit="hidePopup"
                className="hv-tooltip"
                onPointerEnter={() => clearTimeout(timer.current)}
                onPointerLeave={() => after(120, false)}
            >
                {content}
            </Popup>
        </>
    );
}
