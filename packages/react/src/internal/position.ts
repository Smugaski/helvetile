import { useState, type CSSProperties, type RefObject } from 'react';
import { clamp, isRtl, useIsoLayoutEffect } from './util.js';

/** A side of the anchor. */
export type Side = 'top' | 'bottom' | 'left' | 'right';
/** Alignment along the anchor's edge. */
export type Align = 'start' | 'center' | 'end';
/** A side with an optional alignment, such as `bottom-start`. */
export type Placement = Side | `${Side}-${Align}`;
/** Anything with a position on screen, such as the pointer. */
export interface VirtualAnchor {
    getBoundingClientRect(): DOMRect;
}
const OPPOSITE: Record<Side, Side> = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' };

/** A rectangle in viewport pixels. */
export interface Rect {
    left: number;
    top: number;
    width: number;
    height: number;
}

/**
 * Places a box beside an anchor. It flips to the other side when it fits better there, and
 * stays on screen.
 *
 * @param anchor - Where the anchor is.
 * @param box - Size of the box to place.
 * @param view - Size of the viewport.
 * @param placement - Preferred side and alignment.
 * @param options - Gap to the anchor, margin to the screen edge, and text direction.
 * @returns The top left corner and the side that was used.
 */
export function computePosition(
    anchor: Rect,
    box: { width: number; height: number },
    view: { width: number; height: number },
    placement: Placement,
    { gap = 5, margin = 5, rtl = false } = {},
) {
    let [side, align = 'center'] = placement.split('-') as [Side, Align?];
    const right = anchor.left + anchor.width;
    const bottom = anchor.top + anchor.height;
    const room = {
        top: anchor.top,
        bottom: view.height - bottom,
        left: anchor.left,
        right: view.width - right,
    };
    const vertical = side === 'top' || side === 'bottom';
    const need = (vertical ? box.height : box.width) + gap + margin;
    if (room[side] < need && room[OPPOSITE[side]] > room[side]) side = OPPOSITE[side];
    if (vertical && rtl && align !== 'center') align = align === 'start' ? 'end' : 'start';
    // Where the box starts along the anchor's edge.
    const along = (start: number, size: number, own: number) => {
        if (align === 'start') return start;
        if (align === 'end') return start + size - own;
        return start + (size - own) / 2;
    };

    let left: number;
    let top: number;
    if (vertical) {
        left = along(anchor.left, anchor.width, box.width);
        top = side === 'top' ? anchor.top - box.height - gap : bottom + gap;
    } else {
        left = side === 'left' ? anchor.left - box.width - gap : right + gap;
        top = along(anchor.top, anchor.height, box.height);
    }

    return {
        left: clamp(left, margin, Math.max(margin, view.width - box.width - margin)),
        top: clamp(top, margin, Math.max(margin, view.height - box.height - margin)),
        side,
    };
}

/**
 * Keeps a floating box beside its anchor while either one moves or resizes.
 *
 * @param anchorRef - Element or point to sit beside.
 * @param boxRef - The floating box.
 * @param options - Whether it is open, and how to place it.
 * @returns Styles for the box and the side it ended up on. The box is transparent until it is
 * measured, not hidden, because hidden elements cannot take focus.
 */
export function usePosition(
    anchorRef: RefObject<Element | VirtualAnchor | null>,
    boxRef: RefObject<HTMLElement | null>,
    {
        open,
        placement = 'bottom-start',
        matchWidth = false,
        gap,
    }: { open: boolean; placement?: Placement; matchWidth?: boolean; gap?: number },
): { style: CSSProperties; side: Side } {
    const [pos, setPos] = useState<{
        left: number;
        top: number;
        side: Side;
        width?: number;
    } | null>(null);
    useIsoLayoutEffect(() => {
        if (!open) return setPos(null);
        const update = () => {
            const anchor = anchorRef.current;
            const box = boxRef.current;
            if (!anchor || !box) return;
            const a = anchor.getBoundingClientRect();
            if (matchWidth) box.style.minWidth = `${a.width}px`;
            const next = computePosition(
                a,
                { width: box.offsetWidth, height: box.offsetHeight },
                {
                    width: document.documentElement.clientWidth || window.innerWidth,
                    height: window.innerHeight,
                },
                placement,
                { gap, rtl: isRtl(box) },
            );
            const value = { ...next, width: matchWidth ? a.width : undefined };
            setPos((old) =>
                old &&
                old.left === value.left &&
                old.top === value.top &&
                old.side === value.side &&
                old.width === value.width
                    ? old
                    : value,
            );
        };
        update();
        const observer = new ResizeObserver(update);
        if (boxRef.current) observer.observe(boxRef.current);
        window.addEventListener('scroll', update, { capture: true, passive: true });
        window.addEventListener('resize', update);
        return () => {
            observer.disconnect();
            window.removeEventListener('scroll', update, true);
            window.removeEventListener('resize', update);
        };
    }, [open, placement, matchWidth, gap, anchorRef, boxRef]);
    return {
        side: pos?.side ?? (placement.split('-')[0] as Side),
        style: pos
            ? { position: 'fixed', left: pos.left, top: pos.top, minWidth: pos.width }
            : { position: 'fixed', left: 0, top: 0, opacity: 0 },
    };
}
