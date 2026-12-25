import type { PointerEvent } from 'react';
import { clamp } from '../internal/util.js';
import { prefersReducedMotion } from './animations.js';

/** From the Windows Phone Toolkit's TiltEffect: 0.3 radians at most, 25px depression, 100ms return. */
const MAX_ANGLE = 17.2;
const DEPRESSION = 25;

/**
 * Leans an element towards a point.
 *
 * @param el - Element being pressed.
 * @param x - Horizontal position in the viewport.
 * @param y - Vertical position in the viewport.
 */
function press(el: HTMLElement, x: number, y: number) {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const nx = clamp((x - r.left) / r.width, 0, 1) - 0.5;
    const ny = clamp((y - r.top) / r.height, 0, 1) - 0.5;
    // Wide controls turn less, so their far edge does not swing out.
    const limit = Math.min(1, 140 / Math.max(r.width, r.height));
    const force = Math.max(Math.abs(nx), Math.abs(ny)) * 2;
    el.style.transition = 'none';
    el.style.transform = `perspective(800px) translateZ(${-(1 - force) * DEPRESSION}px) rotateX(${-ny * 2 * MAX_ANGLE * limit}deg) rotateY(${nx * 2 * MAX_ANGLE * limit}deg)`;
}

/**
 * Pointer handlers that tilt an element towards the finger.
 *
 * @param enabled - Whether to tilt. When false, no handlers are returned.
 * @returns Props to spread on the element.
 */
export function tiltHandlers(enabled: boolean) {
    if (!enabled) return {};
    const release = (e: PointerEvent<HTMLElement>) => {
        const { style } = e.currentTarget;
        if (!style.transform) return;
        style.transition = 'transform 100ms ease-out 60ms';
        style.transform = '';
    };
    return {
        onPointerDown(e: PointerEvent<HTMLElement>) {
            if (
                e.button !== 0 ||
                prefersReducedMotion() ||
                e.currentTarget.matches(':disabled,[aria-disabled=true]')
            )
                return;
            press(e.currentTarget, e.clientX, e.clientY);
        },
        onPointerUp: release,
        onPointerLeave: release,
        onPointerCancel: release,
    };
}

/**
 * Combines our handlers with the caller's, which run first.
 *
 * @param own - Our handlers.
 * @param given - Props from the caller, which may hold handlers with the same names.
 * @returns Our handlers, each calling the caller's first.
 */
export function chain<P extends object>(own: P, given: object): P {
    const out = { ...own } as Record<string, unknown>;
    for (const [key, fn] of Object.entries(own)) {
        const other = (given as Record<string, unknown>)[key];
        if (typeof fn === 'function' && typeof other === 'function')
            out[key] = (...args: unknown[]) => {
                (other as (...a: unknown[]) => void)(...args);
                (fn as (...a: unknown[]) => void)(...args);
            };
    }
    return out as P;
}
