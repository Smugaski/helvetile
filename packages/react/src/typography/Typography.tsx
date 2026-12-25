'use client';
import {
    createElement,
    forwardRef,
    type AnchorHTMLAttributes,
    type ElementType,
    type HTMLAttributes,
} from 'react';
import { cx, on, type BaseProps } from '../internal/util.js';
import { useComponentProps, usePlatform } from '../theme/context.js';
import type { TypeVariant } from '../theme/createTheme.js';

/** Props for {@link Typography}. */
export interface TypographyProps extends HTMLAttributes<HTMLElement> {
    /** Step of the type ramp. Sizes differ between desktop and phone. */
    variant?: TypeVariant;
    /** Element to render. Defaults to a heading or paragraph that suits the variant. */
    as?: ElementType;
    /** `subtle` for secondary text, `accent` for accent-coloured text that stays readable. */
    tone?: 'default' | 'subtle' | 'accent' | 'error';
    /** Cuts one line of text short with an ellipsis. */
    truncate?: boolean;
}

const elements: Record<TypeVariant, ElementType> = {
    header: 'h1',
    subheader: 'h2',
    title: 'h3',
    subtitle: 'h4',
    body: 'p',
    base: 'p',
    caption: 'span',
    panoramaTitle: 'h1',
    pivotHeader: 'h2',
};

/** Text on the Metro type ramp: light weights at large sizes, regular ones for reading. */
export const Typography = forwardRef<HTMLElement, TypographyProps>(function Typography(props, ref) {
    const {
        variant = 'body',
        as,
        tone = 'default',
        truncate,
        className,
        ...rest
    } = useComponentProps('Typography', props);
    return createElement(as ?? elements[variant], {
        ...rest,
        ref,
        className: cx('hv-text', className),
        'data-variant': variant,
        'data-tone': tone,
        'data-truncate': on(truncate),
    });
});

/** Props for {@link Link}. */
export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement>, BaseProps {
    /** Element to render instead of `a`, such as a router's link component. */
    as?: ElementType;
}

/** Inline link in the accent colour. */
export const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link(props, ref) {
    const { as = 'a', platform, className, ...rest } = useComponentProps('Link', props);
    return createElement(as, {
        ...rest,
        ref,
        className: cx('hv-link', className),
        'data-platform': usePlatform(platform),
    });
});
