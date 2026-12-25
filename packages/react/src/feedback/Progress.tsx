'use client';
import { forwardRef, type CSSProperties, type HTMLAttributes } from 'react';
import { clamp, cx, type BaseProps } from '../internal/util.js';
import { useComponentProps, usePlatform } from '../theme/context.js';

/** Props for {@link ProgressBar}. */
export interface ProgressBarProps extends HTMLAttributes<HTMLDivElement>, BaseProps {
    /** Progress so far. Leave out while the total is unknown, to show the travelling dots. */
    value?: number;
    /** Value that means finished. */
    max?: number;
    /** Accessible name. */
    label?: string;
    /** `paused` dims the bar, `error` colours it. */
    status?: 'normal' | 'paused' | 'error';
}

/** Progress along a line: a flat bar, or five dots gliding past while the total is unknown. */
export const ProgressBar = forwardRef<HTMLDivElement, ProgressBarProps>(
    function ProgressBar(props, ref) {
        const {
            value,
            max = 100,
            label = 'Progress',
            status = 'normal',
            platform,
            className,
            ...rest
        } = useComponentProps('ProgressBar', props);
        const known = value !== undefined;
        const now = known ? clamp(value, 0, max) : undefined;
        return (
            <div
                aria-label={rest['aria-labelledby'] ? undefined : label}
                {...rest}
                ref={ref}
                role="progressbar"
                aria-valuemin={known ? 0 : undefined}
                aria-valuemax={known ? max : undefined}
                aria-valuenow={now}
                className={cx('hv-progress', className)}
                data-status={status}
                data-indeterminate={known ? undefined : ''}
                data-platform={usePlatform(platform)}
            >
                {known ? (
                    <div
                        className="hv-progress-fill"
                        style={{ inlineSize: `${max > 0 ? (now! / max) * 100 : 0}%` }}
                    />
                ) : (
                    Array.from({ length: 5 }, (_, i) => (
                        <i
                            key={i}
                            className="hv-progress-dot"
                            style={{ '--i': i } as CSSProperties}
                        />
                    ))
                )}
            </div>
        );
    },
);

/** Props for {@link ProgressRing}. */
export interface ProgressRingProps extends HTMLAttributes<HTMLSpanElement>, BaseProps {
    /** 20, 40 or 60 pixels, or any other number of pixels. */
    size?: 'small' | 'medium' | 'large' | number;
    /** Accessible name. */
    label?: string;
}
const ringSizes = { small: 20, medium: 40, large: 60 };

/** Dots orbiting while something of unknown length happens. */
export const ProgressRing = forwardRef<HTMLSpanElement, ProgressRingProps>(
    function ProgressRing(props, ref) {
        const {
            size = 'small',
            label = 'Loading',
            platform,
            className,
            style,
            ...rest
        } = useComponentProps('ProgressRing', props);
        const px = typeof size === 'number' ? size : ringSizes[size];
        return (
            <span
                aria-label={label}
                {...rest}
                ref={ref}
                role="progressbar"
                className={cx('hv-ring', className)}
                data-platform={usePlatform(platform)}
                style={{ inlineSize: px, blockSize: px, ...style }}
            >
                {Array.from({ length: 5 }, (_, i) => (
                    <i key={i} style={{ '--i': i } as CSSProperties} />
                ))}
            </span>
        );
    },
);

/** Props for {@link Skeleton}. */
export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
    /** CSS width. */
    width?: number | string;
    /** CSS height. */
    height?: number | string;
}

/** A flat placeholder for content that is loading. Mark the region it stands in with `aria-busy`. */
export const Skeleton = forwardRef<HTMLDivElement, SkeletonProps>(function Skeleton(
    { width = '100%', height = 20, className, style, ...rest },
    ref,
) {
    return (
        <div
            {...rest}
            ref={ref}
            aria-hidden="true"
            className={cx('hv-skeleton', className)}
            style={{ inlineSize: width, blockSize: height, ...style }}
        />
    );
});
