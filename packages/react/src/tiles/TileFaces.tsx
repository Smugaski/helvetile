'use client';
import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../internal/util.js';

/** Props for {@link TileFigure}. */
export interface TileFigureProps extends HTMLAttributes<HTMLSpanElement> {
    /** The number, as it should be shown. */
    value: ReactNode;
    /** What it counts. */
    label?: ReactNode;
}

/** A tile face with one large number. */
export const TileFigure = forwardRef<HTMLSpanElement, TileFigureProps>(
    function TileFigure(props, ref) {
        const { value, label, className, ...rest } = props;
        return (
            <span {...rest} ref={ref} className={cx('hv-tile-figure', className)}>
                <span className="hv-tile-figure-value">{value}</span>
                {/* Keeps the two apart when they are read out. */}
                {label && ' '}
                {label && <span>{label}</span>}
            </span>
        );
    },
);

/** Props for {@link TileText}. */
export interface TileTextProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'title'> {
    /** Larger first line. */
    title?: ReactNode;
    /** The other lines. Each is cut short when it does not fit. */
    lines?: ReactNode[];
}

/** A tile face with a headline and a few lines. */
export const TileText = forwardRef<HTMLSpanElement, TileTextProps>(function TileText(props, ref) {
    const { title, lines = [], className, ...rest } = props;
    return (
        <span {...rest} ref={ref} className={cx('hv-tile-text', className)}>
            {title && <span className="hv-tile-text-title">{title}</span>}
            {lines.map((line, i) => (
                <span key={i}> {line}</span>
            ))}
        </span>
    );
});

/** Props for {@link TileChart}. */
export interface TileChartProps extends HTMLAttributes<HTMLSpanElement> {
    /** One bar each, oldest first. The last one stands out. */
    values: number[];
    /** What the bars show, for screen readers. */
    label: string;
}

/** A tile face with a small bar chart. */
export const TileChart = forwardRef<HTMLSpanElement, TileChartProps>(
    function TileChart(props, ref) {
        const { values, label, className, ...rest } = props;
        const top = Math.max(1, ...values);
        return (
            <span
                {...rest}
                ref={ref}
                role="img"
                aria-label={label}
                className={cx('hv-tile-chart', className)}
            >
                {values.map((value, i) => (
                    <i key={i} style={{ blockSize: `${(Math.max(0, value) / top) * 100}%` }} />
                ))}
            </span>
        );
    },
);
