'use client';
import {
    createElement,
    forwardRef,
    useState,
    type CSSProperties,
    type HTMLAttributes,
    type ReactNode,
} from 'react';
import { CloseIcon, PersonIcon } from '../icons/index.js';
import { cx, on, type BaseProps } from '../internal/util.js';
import { chain, tiltHandlers } from '../motion/tilt-effect.js';
import { useComponentProps, usePlatform } from '../theme/context.js';

/** Props for {@link Card}. */
export interface CardProps extends Omit<HTMLAttributes<HTMLElement>, 'title'>, BaseProps {
    /** Heading. */
    title?: ReactNode;
    /** Line under the heading. */
    subtitle?: ReactNode;
    /** Picture or other media, edge to edge at the top. */
    media?: ReactNode;
    /** Buttons at the bottom. Leave them out when the card itself is a link. */
    actions?: ReactNode;
    /** Makes the whole card a link. */
    href?: string;
    /** Heading level, to fit the page's outline. */
    level?: 2 | 3 | 4 | 5 | 6;
    /** Main content. */
    children?: ReactNode;
}

/** A flat panel for one subject. With `href` or `onClick` the whole card can be pressed. */
export const Card = forwardRef<HTMLElement, CardProps>(function Card(props, ref) {
    const {
        title,
        subtitle,
        media,
        actions,
        href,
        level = 3,
        platform: platformProp,
        className,
        children,
        ...rest
    } = useComponentProps('Card', props);
    const platform = usePlatform(platformProp);
    let element = 'article';
    if (href) element = 'a';
    else if (rest.onClick) element = 'button';
    const interactive = element !== 'article';
    // A button may only hold inline content, so its parts are spans.
    const part = interactive ? 'span' : 'div';
    return createElement(
        element,
        {
            ...rest,
            ...chain(tiltHandlers(interactive && platform === 'phone'), rest),
            ref,
            href,
            type: element === 'button' ? 'button' : undefined,
            className: cx('hv-card', className),
            'data-platform': platform,
        },
        media && createElement(part, { className: 'hv-card-media' }, media),
        createElement(
            part,
            { className: 'hv-card-body' },
            title &&
                createElement(
                    interactive ? 'span' : `h${level}`,
                    { className: 'hv-card-title' },
                    title,
                ),
            subtitle && createElement(part, { className: 'hv-card-subtitle' }, subtitle),
            children && createElement(part, { className: 'hv-card-content' }, children),
        ),
        actions && createElement(part, { className: 'hv-card-actions' }, actions),
    );
});

/** Props for {@link Avatar}. */
export interface AvatarProps extends HTMLAttributes<HTMLSpanElement>, BaseProps {
    /** Name of the person. Gives the initials and the accessible name. */
    name?: string;
    /** Address of the picture. */
    src?: string;
    /** Width and height in pixels. */
    size?: number;
    /** Hides it from screen readers, when the name is already written beside it. */
    decorative?: boolean;
}

/** First letters of the first and last word of a name. */
function initials(name: string): string {
    const words = name.trim().split(/\s+/).filter(Boolean);
    const ends = words.length > 1 ? [words[0]!, words.at(-1)!] : words;
    return ends.map((word) => [...word][0]!.toUpperCase()).join('');
}

/** A square picture of a person. Falls back to initials, then to an icon. */
export const Avatar = forwardRef<HTMLSpanElement, AvatarProps>(function Avatar(props, ref) {
    const {
        name = '',
        src,
        size,
        decorative = false,
        platform: platformProp,
        className,
        style,
        ...rest
    } = useComponentProps('Avatar', props);
    const platform = usePlatform(platformProp);
    const [broken, setBroken] = useState<string>();
    const pixels = size ?? (platform === 'phone' ? 56 : 40);
    let content: ReactNode = initials(name) || <PersonIcon size={pixels * 0.6} />;
    if (src && src !== broken) content = <img src={src} alt="" onError={() => setBroken(src)} />;
    const named = !decorative && !!name;
    return (
        <span
            {...(named ? { role: 'img', 'aria-label': name } : { 'aria-hidden': true })}
            {...rest}
            ref={ref}
            className={cx('hv-avatar', className)}
            data-platform={platform}
            style={{ '--hv-size': `${pixels}px`, ...style } as CSSProperties}
        >
            {content}
        </span>
    );
});

/** Props for {@link Tag}. */
export interface TagProps extends HTMLAttributes<HTMLSpanElement>, BaseProps {
    /** Icon before the text. */
    icon?: ReactNode;
    /** Fills the tag with the accent colour. */
    accent?: boolean;
    /** Adds a remove button. */
    onRemove?: () => void;
    /** Accessible name of the remove button. */
    removeLabel?: string;
    /** Text of the tag. */
    children?: ReactNode;
}

/** A short label for a category or an active filter. */
export const Tag = forwardRef<HTMLSpanElement, TagProps>(function Tag(props, ref) {
    const {
        icon,
        accent = false,
        onRemove,
        removeLabel,
        platform: platformProp,
        className,
        children,
        ...rest
    } = useComponentProps('Tag', props);
    const platform = usePlatform(platformProp);
    const text = typeof children === 'string' ? ` ${children}` : '';
    return (
        <span
            {...rest}
            ref={ref}
            className={cx('hv-tag', className)}
            data-accent={on(accent)}
            data-platform={platform}
        >
            {icon}
            <span className="hv-tag-text">{children}</span>
            {onRemove && (
                <button
                    type="button"
                    className="hv-tag-remove"
                    aria-label={removeLabel ?? `Remove${text}`}
                    onClick={onRemove}
                >
                    <CloseIcon size={12} />
                </button>
            )}
        </span>
    );
});

/** One entry of a {@link Timeline}. */
export interface TimelineItem {
    /** What happened. */
    title: ReactNode;
    /** When it happened. */
    time?: ReactNode;
    /** More about it. */
    description?: ReactNode;
    /** Icon in the marker. */
    icon?: ReactNode;
    /** Marks what is happening now. */
    current?: boolean;
}

/** Props for {@link Timeline}. */
export interface TimelineProps
    extends Omit<HTMLAttributes<HTMLOListElement>, 'children'>, BaseProps {
    /** The entries, in order. */
    items: TimelineItem[];
}

/** Events in order along a line. Desktop puts times on the left, phones above each title. */
export const Timeline = forwardRef<HTMLOListElement, TimelineProps>(function Timeline(props, ref) {
    const { items, platform, className, ...rest } = useComponentProps('Timeline', props);
    return (
        <ol
            {...rest}
            ref={ref}
            role="list"
            className={cx('hv-timeline', className)}
            data-platform={usePlatform(platform)}
        >
            {items.map((item, i) => (
                <li key={i} aria-current={item.current ? 'step' : undefined}>
                    <span className="hv-timeline-time">{item.time}</span>
                    <span className="hv-timeline-marker" data-icon={on(item.icon)}>
                        {item.icon}
                    </span>
                    <div className="hv-timeline-body">
                        <div className="hv-timeline-title">{item.title}</div>
                        {item.description && (
                            <div className="hv-timeline-description">{item.description}</div>
                        )}
                    </div>
                </li>
            ))}
        </ol>
    );
});
