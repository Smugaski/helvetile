'use client';
import { forwardRef, type HTMLAttributes } from 'react';
import { cx } from '../internal/util.js';
import { chain, tiltHandlers } from './tilt-effect.js';

/** Props for {@link Tilt}. */
export interface TiltProps extends HTMLAttributes<HTMLDivElement> {
    /** Turns the effect off. */
    disabled?: boolean;
}

/** Windows Phone's tilt effect: the content leans towards the point being pressed. */
export const Tilt = forwardRef<HTMLDivElement, TiltProps>(function Tilt(
    { disabled = false, className, ...rest },
    ref,
) {
    return (
        <div
            {...rest}
            {...chain(tiltHandlers(!disabled), rest)}
            ref={ref}
            className={cx('hv-tilt', className)}
        />
    );
});
