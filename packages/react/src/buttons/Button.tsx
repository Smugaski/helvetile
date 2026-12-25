'use client';
import {
    forwardRef,
    type AnchorHTMLAttributes,
    type ButtonHTMLAttributes,
    type MouseEvent,
    type ReactNode,
} from 'react';
import { ProgressRing } from '../feedback/Progress.js';
import { cx, on, useControlled, type BaseProps } from '../internal/util.js';
import { chain, tiltHandlers } from '../motion/tilt-effect.js';
import { useComponentProps, usePlatform } from '../theme/context.js';

/** Props for {@link Button}. */
export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, BaseProps {
    /** `primary` fills with the accent, `danger` with red. */
    variant?: 'standard' | 'primary' | 'danger';
    /** Shows a progress ring and ignores presses, while keeping focus. */
    loading?: boolean;
    /** Icon before the text. */
    icon?: ReactNode;
    /** Fills the available width. */
    block?: boolean;
    /** Makes it a link that looks like a button. Mark the current one with `aria-current`. */
    href?: string;
    /** Where the link opens. */
    target?: string;
    /** Relationship of the link's page to this one. */
    rel?: string;
    /** Saves the link's file instead of opening it, under this name if there is one. */
    download?: string | boolean;
}

/** Starts an action. Bordered and flat; it inverts when pressed, and tilts on phones. */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(props, ref) {
    const {
        variant = 'standard',
        loading = false,
        icon,
        block,
        platform: platformProp,
        className,
        children,
        onClick,
        type = 'button',
        href,
        target,
        rel,
        download,
        ...rest
    } = useComponentProps('Button', props);
    const platform = usePlatform(platformProp);
    const press = (e: MouseEvent<HTMLButtonElement>) => {
        if (loading) {
            e.preventDefault();
            e.stopPropagation();
        } else onClick?.(e);
    };
    const link = href !== undefined && !rest.disabled;
    // Both elements take the attributes used here, so one type is enough.
    const Element = (link ? 'a' : 'button') as 'button';
    return (
        <Element
            {...rest}
            {...chain(tiltHandlers(platform === 'phone' && !loading), rest)}
            {...(link ? { href, target, rel, download } : { type })}
            ref={ref}
            onClick={press}
            aria-busy={loading || undefined}
            aria-disabled={loading || rest['aria-disabled'] || undefined}
            className={cx('hv-button', className)}
            data-variant={variant}
            data-block={on(block)}
            data-platform={platform}
        >
            {loading ? <ProgressRing size={18} /> : icon}
            {children !== undefined && children !== null && (
                <span className="hv-button-text">{children}</span>
            )}
        </Element>
    );
});

/** Props for {@link IconButton}. */
export interface IconButtonProps
    extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'>, BaseProps {
    /** Accessible name. Required, because an icon alone says nothing to a screen reader. */
    label: string;
    /** The icon. */
    children: ReactNode;
    /** `circle` draws the Metro ring, `plain` leaves it off. */
    shape?: 'circle' | 'square' | 'plain';
    /** Smaller ring for tight spaces. */
    size?: 'small' | 'medium';
}

/** A ringed icon, as found in app bars. */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
    function IconButton(props, ref) {
        const {
            label,
            children,
            shape = 'circle',
            size = 'medium',
            platform: platformProp,
            className,
            type = 'button',
            ...rest
        } = useComponentProps('IconButton', props);
        const platform = usePlatform(platformProp);
        return (
            <button
                aria-label={label}
                {...rest}
                {...chain(tiltHandlers(platform === 'phone'), rest)}
                ref={ref}
                type={type}
                className={cx('hv-icon-button', className)}
                data-shape={shape}
                data-size={size}
                data-platform={platform}
            >
                {children}
            </button>
        );
    },
);

/** Props for {@link ToggleButton}. */
export interface ToggleButtonProps extends Omit<
    ButtonProps,
    'onChange' | 'variant' | 'loading' | 'href' | 'target' | 'rel' | 'download'
> {
    /** Whether it is on, when you control it. */
    pressed?: boolean;
    /** Whether it starts on. */
    defaultPressed?: boolean;
    /** Called with the new state. */
    onChange?: (pressed: boolean) => void;
}

/** A button that stays on or off. */
export const ToggleButton = forwardRef<HTMLButtonElement, ToggleButtonProps>(
    function ToggleButton(props, ref) {
        const {
            pressed,
            defaultPressed = false,
            onChange,
            onClick,
            className,
            ...rest
        } = useComponentProps('ToggleButton', props);
        const [isOn, setOn] = useControlled(pressed, defaultPressed, onChange);
        return (
            <Button
                {...rest}
                ref={ref}
                aria-pressed={isOn}
                className={cx('hv-toggle-button', className)}
                onClick={(e) => {
                    onClick?.(e);
                    if (!e.defaultPrevented) setOn(!isOn);
                }}
            />
        );
    },
);

/** Props for {@link HyperlinkButton}. */
export interface HyperlinkButtonProps extends AnchorHTMLAttributes<HTMLAnchorElement>, BaseProps {}

/** A link that looks like an action: accent text without a border. */
export const HyperlinkButton = forwardRef<HTMLAnchorElement, HyperlinkButtonProps>(
    function HyperlinkButton(props, ref) {
        const {
            platform: platformProp,
            className,
            ...rest
        } = useComponentProps('HyperlinkButton', props);
        const platform = usePlatform(platformProp);
        return (
            <a
                {...rest}
                {...chain(tiltHandlers(platform === 'phone'), rest)}
                ref={ref}
                className={cx('hv-hyperlink', className)}
                data-platform={platform}
            />
        );
    },
);
