'use client';
import {
    createElement,
    forwardRef,
    type CSSProperties,
    type ElementType,
    type HTMLAttributes,
} from 'react';
import { cx } from '../internal/util.js';
import { useComponentProps, usePlatform } from '../theme/context.js';
import type { Platform } from '../theme/createTheme.js';

/** A spacing step (multiples of the theme's 4px unit) or any CSS length. */
export type Space = number | string;
/** One value, or separate values for the two forms. */
export type Responsive<T> = T | { desktop: T; phone: T };

const space = (v: Space | undefined) =>
    typeof v === 'number' ? `calc(var(--hv-space) * ${v})` : v;
/** Reads a responsive value for the current platform. */
function pick<T>(v: Responsive<T> | undefined, platform: Platform): T | undefined {
    return typeof v === 'object' && v !== null && 'phone' in v ? v[platform] : (v as T | undefined);
}

/** Props for {@link Box}. */
export interface BoxProps extends HTMLAttributes<HTMLElement> {
    /** Element to render. */
    as?: ElementType;
    /** Padding on every side. */
    p?: Responsive<Space>;
    /** Inline (left and right) padding. */
    px?: Responsive<Space>;
    /** Block (top and bottom) padding. */
    py?: Responsive<Space>;
    /** Margin on every side. */
    m?: Responsive<Space>;
}

/** Turns spacing props into styles for the current platform. */
function useBox(props: BoxProps): {
    platform: Platform;
    as: ElementType;
    style: CSSProperties;
    rest: HTMLAttributes<HTMLElement>;
} {
    const { as = 'div', p, px, py, m, style, ...rest } = props;
    const platform = usePlatform();
    const box: CSSProperties = {};
    if (p !== undefined) box.padding = space(pick(p, platform));
    if (px !== undefined) box.paddingInline = space(pick(px, platform));
    if (py !== undefined) box.paddingBlock = space(pick(py, platform));
    if (m !== undefined) box.margin = space(pick(m, platform));
    return { platform, as, style: { ...box, ...style }, rest };
}

/** A plain element with spacing props on the theme's scale. */
export const Box = forwardRef<HTMLElement, BoxProps>(function Box(props, ref) {
    const { as, style, rest } = useBox(props);
    return createElement(as, { ...rest, ref, style, className: cx('hv-box', rest.className) });
});

/** Props for {@link Stack}. */
export interface StackProps extends BoxProps {
    /** `column` stacks downwards, `row` across. */
    direction?: Responsive<'row' | 'column'>;
    /** Space between children. */
    gap?: Responsive<Space>;
    /** Cross-axis alignment. */
    align?: CSSProperties['alignItems'];
    /** Main-axis distribution. */
    justify?: CSSProperties['justifyContent'];
    /** Lets children wrap onto more lines. */
    wrap?: boolean;
}

/** Lays children out in a row or column with even gaps. */
export const Stack = forwardRef<HTMLElement, StackProps>(function Stack(props, ref) {
    const {
        direction = 'column',
        gap = 2,
        align,
        justify,
        wrap,
        ...box
    } = useComponentProps('Stack', props);
    const { platform, as, style, rest } = useBox(box);
    return createElement(as, {
        ...rest,
        ref,
        className: cx('hv-stack', rest.className),
        style: {
            flexDirection: pick(direction, platform),
            gap: space(pick(gap, platform)),
            alignItems: align,
            justifyContent: justify,
            flexWrap: wrap ? 'wrap' : undefined,
            ...style,
        },
    });
});

/** Props for {@link Grid}. */
export interface GridProps extends BoxProps {
    /** Number of equal columns. */
    columns?: Responsive<number>;
    /** Fits as many columns of at least this width as possible. Replaces `columns`. */
    minColumnWidth?: Responsive<number | string>;
    /** Space between cells. */
    gap?: Responsive<Space>;
}

/** An even grid. */
export const Grid = forwardRef<HTMLElement, GridProps>(function Grid(props, ref) {
    const {
        columns = { desktop: 12, phone: 4 },
        minColumnWidth,
        gap = { desktop: 5, phone: 3 },
        ...box
    } = useComponentProps('Grid', props);
    const { platform, as, style, rest } = useBox(box);
    const min = pick(minColumnWidth, platform);
    return createElement(as, {
        ...rest,
        ref,
        className: cx('hv-grid', rest.className),
        style: {
            gridTemplateColumns:
                min !== undefined
                    ? `repeat(auto-fill, minmax(min(100%, ${typeof min === 'number' ? `${min}px` : min}), 1fr))`
                    : `repeat(${pick(columns, platform)}, minmax(0, 1fr))`,
            gap: space(pick(gap, platform)),
            ...style,
        },
    });
});

/** Props for {@link Surface}. */
export interface SurfaceProps extends BoxProps {
    /** Which of the theme's flat fills to use. */
    tone?: 'surface' | 'chrome' | 'accent' | 'inverse';
    /** Draws the theme's border. */
    bordered?: boolean;
}

/** A flat block of colour. Metro separates content with colour and space, never with shadows. */
export const Surface = forwardRef<HTMLElement, SurfaceProps>(function Surface(props, ref) {
    const { tone = 'surface', bordered, ...box } = useComponentProps('Surface', props);
    const { as, style, rest } = useBox({ p: 5, ...box });
    return createElement(as, {
        ...rest,
        ref,
        style,
        className: cx('hv-surface', rest.className),
        'data-tone': tone,
        'data-bordered': bordered ? '' : undefined,
    });
});

/** Props for {@link Divider}. */
export interface DividerProps extends HTMLAttributes<HTMLElement> {
    /** Direction of the line. */
    orientation?: 'horizontal' | 'vertical';
}

/** A thin line between groups. Use space first; reach for a line when space is not enough. */
export const Divider = forwardRef<HTMLHRElement, DividerProps>(function Divider(
    { orientation = 'horizontal', className, ...rest },
    ref,
) {
    return (
        <hr
            {...rest}
            ref={ref}
            className={cx('hv-divider', className)}
            data-orientation={orientation}
            aria-orientation={orientation === 'vertical' ? 'vertical' : undefined}
        />
    );
});
