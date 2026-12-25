'use client';
import {
    forwardRef,
    type ForwardRefExoticComponent,
    type RefAttributes,
    type SVGAttributes,
} from 'react';
import { cx } from '../internal/util.js';

/** Props for {@link Icon}. */
export interface IconProps extends Omit<SVGAttributes<SVGSVGElement>, 'children'> {
    /** Width and height. Defaults to 20px. */
    size?: number | string;
    /** Accessible name. Without one the icon is hidden from screen readers. */
    label?: string;
}
/** A component made by {@link createIcon}. */
export type IconComponent = ForwardRefExoticComponent<IconProps & RefAttributes<SVGSVGElement>>;

/**
 * Makes an icon component from path data on a 20x20 grid.
 *
 * @param name - Name used in React DevTools.
 * @param stroke - Path to draw as a line.
 * @param fill - Path to fill.
 * @returns The icon component.
 */
export function createIcon(name: string, stroke: string, fill?: string): IconComponent {
    const Icon = forwardRef<SVGSVGElement, IconProps>(function Icon(
        { size = 20, label, className, ...rest },
        ref,
    ) {
        return (
            <svg
                viewBox="0 0 20 20"
                width={size}
                height={size}
                focusable="false"
                role={label ? 'img' : undefined}
                aria-label={label}
                aria-hidden={label ? undefined : true}
                {...rest}
                ref={ref}
                className={cx('hv-icon', className)}
            >
                {stroke && (
                    <path
                        d={stroke}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinejoin="miter"
                    />
                )}
                {fill && <path d={fill} fill="currentColor" />}
            </svg>
        );
    });
    Icon.displayName = `${name}Icon`;
    return Icon;
}
