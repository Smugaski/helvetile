import { useRef, type CSSProperties, type MouseEvent, type PointerEvent } from 'react';

/** Options for {@link useSwipe}. */
export interface SwipeOptions {
    axis: 'x' | 'y';
    /** Called while dragging, with the distance so far. */
    onMove?: (delta: number) => void;
    /** Called on release. `velocity` is in pixels per millisecond. */
    onEnd?: (delta: number, velocity: number) => void;
    /** Called when the browser takes the gesture over, for example to scroll. */
    onCancel?: () => void;
    disabled?: boolean;
}

const THRESHOLD = 8;

/**
 * Drags and swipes along one axis, by touch, pen or mouse. The click after a drag is swallowed.
 *
 * @param options - Axis and callbacks.
 * @returns Props to spread on the element.
 */
export function useSwipe({ axis, onMove, onEnd, onCancel, disabled }: SwipeOptions) {
    const drag = useRef<{ id: number; x: number; y: number; t: number; active: boolean } | null>(
        null,
    );
    const suppress = useRef(false);
    if (disabled) return {};
    const delta = (e: PointerEvent) =>
        axis === 'x' ? e.clientX - drag.current!.x : e.clientY - drag.current!.y;
    return {
        style: { touchAction: axis === 'x' ? 'pan-y' : 'pan-x' } as CSSProperties,
        onPointerDown(e: PointerEvent<HTMLElement>) {
            suppress.current = false;
            if (
                e.button !== 0 ||
                (e.target as Element).closest('input,textarea,select,[data-no-swipe]')
            )
                return;
            drag.current = {
                id: e.pointerId,
                x: e.clientX,
                y: e.clientY,
                t: e.timeStamp,
                active: false,
            };
        },
        onPointerMove(e: PointerEvent<HTMLElement>) {
            const d = drag.current;
            if (!d || d.id !== e.pointerId) return;
            if (!d.active) {
                const along = Math.abs(delta(e));
                const across = Math.abs(axis === 'x' ? e.clientY - d.y : e.clientX - d.x);
                if (across > THRESHOLD && across > along) {
                    drag.current = null;
                    return;
                }
                if (along < THRESHOLD) return;
                d.active = true;
                try {
                    e.currentTarget.setPointerCapture(e.pointerId);
                } catch {
                    /* pointer already gone */
                }
            }
            onMove?.(delta(e));
        },
        onPointerUp(e: PointerEvent<HTMLElement>) {
            const d = drag.current;
            if (d?.active && d.id === e.pointerId) {
                suppress.current = true;
                const by = delta(e);
                onEnd?.(by, Math.abs(by) / Math.max(1, e.timeStamp - d.t));
            }
            drag.current = null;
        },
        onPointerCancel() {
            if (drag.current?.active) onCancel?.();
            drag.current = null;
        },
        onClickCapture(e: MouseEvent<HTMLElement>) {
            if (!suppress.current) return;
            suppress.current = false;
            e.preventDefault();
            e.stopPropagation();
        },
    };
}

/**
 * Decides whether a finished swipe went far or fast enough to count.
 *
 * @param delta - Distance in pixels.
 * @param velocity - Speed in pixels per millisecond.
 * @param size - Size of the element along the axis.
 * @returns True when it counts.
 */
export const swiped = (delta: number, velocity: number, size: number) =>
    Math.abs(delta) > size * 0.3 || (Math.abs(delta) > 30 && velocity > 0.35);
