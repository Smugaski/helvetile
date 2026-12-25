'use client';
import { forwardRef, useRef, type HTMLAttributes, type MouseEvent, type ReactNode } from 'react';
import { CheckIcon, ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from '../icons/index.js';
import { cx, on, useControlled, useDomId, useMergedRef, type BaseProps } from '../internal/util.js';
import { usePresence } from '../motion/Transition.js';
import { useComponentProps, usePlatform } from '../theme/context.js';

/** One level in {@link Breadcrumbs}. */
export interface Crumb {
    /** Text of the level. */
    label: string;
    /** Where it leads. */
    href?: string;
    /** Called when it is chosen, for client-side routing. */
    onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
}

/** Props for {@link Breadcrumbs}. */
export interface BreadcrumbsProps extends HTMLAttributes<HTMLElement>, BaseProps {
    /** Levels from the top down. The last one is the current page. */
    items: Crumb[];
    /** Accessible name of the navigation. */
    label?: string;
}

/** The path to the current page. Phones show only the way back up. */
export const Breadcrumbs = forwardRef<HTMLElement, BreadcrumbsProps>(
    function Breadcrumbs(props, ref) {
        const {
            items,
            label = 'Breadcrumb',
            platform: platformProp,
            className,
            ...rest
        } = useComponentProps('Breadcrumbs', props);
        const platform = usePlatform(platformProp);
        const phone = platform === 'phone';
        const parent = items.at(-2);
        const visible = phone && parent ? [parent] : items;
        return (
            <nav
                aria-label={label}
                {...rest}
                ref={ref}
                className={cx('hv-crumbs', className)}
                data-platform={platform}
            >
                <ol>
                    {visible.map((crumb) => {
                        const last = crumb === items.at(-1);
                        return (
                            <li key={crumb.label}>
                                {phone && !last && (
                                    <ChevronLeftIcon size={14} className="hv-mirror" />
                                )}
                                {last ? (
                                    <span aria-current="page">{crumb.label}</span>
                                ) : (
                                    <a href={crumb.href ?? '#'} onClick={crumb.onClick}>
                                        {crumb.label}
                                    </a>
                                )}
                                {!phone && !last && (
                                    <ChevronRightIcon size={12} className="hv-mirror" />
                                )}
                            </li>
                        );
                    })}
                </ol>
            </nav>
        );
    },
);

/**
 * Works out which page numbers to show.
 *
 * @param count - Number of pages.
 * @param page - Current page, from 1.
 * @param siblings - Pages to show on each side of the current one.
 * @returns Page numbers, with null for a gap.
 */
export function pageRange(count: number, page: number, siblings: number): (number | null)[] {
    const slots = siblings * 2 + 5;
    const range = (from: number, to: number) =>
        Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);
    if (count <= slots) return range(1, count);
    const left = Math.max(page - siblings, 1);
    const right = Math.min(page + siblings, count);
    // A gap has to stand for at least two pages, so a single hidden page is simply shown.
    if (left <= 3) return [...range(1, slots - 2), null, count];
    if (right >= count - 2) return [1, null, ...range(count - slots + 3, count)];
    return [1, null, ...range(left, right), null, count];
}

/** Props for {@link Pagination}. */
export interface PaginationProps extends Omit<HTMLAttributes<HTMLElement>, 'onChange'>, BaseProps {
    /** Number of pages. */
    count: number;
    /** Current page from 1, when you control it. */
    page?: number;
    /** Page shown at the start. */
    defaultPage?: number;
    /** Called with the new page. */
    onChange?: (page: number) => void;
    /** Pages shown on each side of the current one. */
    siblings?: number;
    /** Accessible name of the navigation. */
    label?: string;
    /** Accessible name of the back arrow. */
    previousLabel?: string;
    /** Accessible name of the forward arrow. */
    nextLabel?: string;
    /** Writes the position text on phones. */
    formatPosition?: (page: number, count: number) => string;
}

/** Moves between pages of results. Phones show two arrows and the position. */
export const Pagination = forwardRef<HTMLElement, PaginationProps>(function Pagination(props, ref) {
    const {
        count,
        page: pageProp,
        defaultPage = 1,
        onChange,
        siblings = 1,
        label = 'Pages',
        previousLabel = 'Previous page',
        nextLabel = 'Next page',
        formatPosition = (p: number, c: number) => `${p} of ${c}`,
        platform: platformProp,
        className,
        ...rest
    } = useComponentProps('Pagination', props);
    const platform = usePlatform(platformProp);
    const [page, setPage] = useControlled(pageProp, defaultPage, onChange);
    const arrow = (by: 1 | -1) => (
        <button
            type="button"
            className="hv-page"
            aria-label={by < 0 ? previousLabel : nextLabel}
            disabled={by < 0 ? page <= 1 : page >= count}
            onClick={() => setPage(page + by)}
        >
            {by < 0 ? (
                <ChevronLeftIcon size={16} className="hv-mirror" />
            ) : (
                <ChevronRightIcon size={16} className="hv-mirror" />
            )}
        </button>
    );
    return (
        <nav
            aria-label={label}
            {...rest}
            ref={ref}
            className={cx('hv-pagination', className)}
            data-platform={platform}
        >
            {arrow(-1)}
            {platform === 'phone' ? (
                <span className="hv-page-position" aria-live="polite">
                    {formatPosition(page, count)}
                </span>
            ) : (
                <ol>
                    {pageRange(count, page, siblings).map((n, i) => (
                        <li key={n ?? `gap-${i}`}>
                            {n === null ? (
                                <span className="hv-page-gap">…</span>
                            ) : (
                                <button
                                    type="button"
                                    className="hv-page"
                                    aria-current={n === page ? 'page' : undefined}
                                    onClick={() => setPage(n)}
                                >
                                    {n}
                                </button>
                            )}
                        </li>
                    ))}
                </ol>
            )}
            {arrow(1)}
        </nav>
    );
});

/** One step in a {@link Stepper}. */
export interface Step {
    /** Name of the step. */
    label: string;
    /** Second line. */
    description?: string;
    /** Marks a step that needs attention. */
    error?: boolean;
}

/** Props for {@link Stepper}. */
export interface StepperProps extends HTMLAttributes<HTMLElement>, BaseProps {
    /** The steps, in order. */
    steps: Step[];
    /** Index of the current step. Earlier steps show as done. */
    active: number;
    /** Lets people go back to steps that are done. Phones offer the previous one. */
    onStepClick?: (index: number) => void;
    /** Accessible name of the list. */
    label?: string;
    /** Accessible name of the mark on finished steps. */
    doneLabel?: string;
    /** Writes the position text on phones. */
    formatPosition?: (step: number, count: number) => string;
}

/** Progress through a task with a fixed order. Phones show the current step and a segmented bar. */
export const Stepper = forwardRef<HTMLElement, StepperProps>(function Stepper(props, ref) {
    const {
        steps,
        active,
        onStepClick,
        label = 'Progress',
        doneLabel = 'Done',
        formatPosition = (s: number, c: number) => `Step ${s} of ${c}`,
        platform: platformProp,
        className,
        ...rest
    } = useComponentProps('Stepper', props);
    const platform = usePlatform(platformProp);
    const state = (i: number) => {
        if (steps[i]!.error) return 'error';
        if (i < active) return 'done';
        return i === active ? 'active' : 'next';
    };
    const shared = { 'aria-label': label, ...rest, className: cx('hv-stepper', className) };
    const current = steps[Math.min(active, steps.length - 1)];
    if (platform === 'phone') {
        const previous = Math.min(active, steps.length) - 1;
        return (
            <section {...shared} ref={ref} data-platform="phone">
                <div className="hv-step-bar" aria-hidden="true">
                    {steps.map((step, i) => (
                        <i key={step.label} data-state={state(i)} />
                    ))}
                </div>
                <div className="hv-step-position">
                    {formatPosition(Math.min(active + 1, steps.length), steps.length)}
                </div>
                <div className="hv-step-current">{current?.label}</div>
                {current?.description && (
                    <div className="hv-step-description">{current.description}</div>
                )}
                {onStepClick && previous >= 0 && (
                    <button
                        type="button"
                        className="hv-step-back"
                        onClick={() => onStepClick(previous)}
                    >
                        <ChevronLeftIcon size={14} className="hv-mirror" />
                        {steps[previous]!.label}
                    </button>
                )}
            </section>
        );
    }
    return (
        <nav {...shared} ref={ref} data-platform="desktop">
            <ol>
                {steps.map((step, i) => {
                    const status = state(i);
                    const face = (
                        <>
                            <span className="hv-step-number">
                                {status === 'done' ? (
                                    <CheckIcon size={14} label={doneLabel} />
                                ) : (
                                    i + 1
                                )}
                            </span>
                            <span className="hv-step-text">
                                {step.label}
                                {step.description && <small>{step.description}</small>}
                            </span>
                        </>
                    );
                    return (
                        <li
                            key={step.label}
                            data-state={status}
                            aria-current={i === active ? 'step' : undefined}
                        >
                            {onStepClick && i < active ? (
                                <button
                                    type="button"
                                    className="hv-step"
                                    onClick={() => onStepClick(i)}
                                >
                                    {face}
                                </button>
                            ) : (
                                <span className="hv-step">{face}</span>
                            )}
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
});

/** Props for {@link Expander}. */
export interface ExpanderProps
    extends Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'onToggle'>, BaseProps {
    /** Header text. */
    title: ReactNode;
    /** Second line in the header. */
    description?: ReactNode;
    /** Icon before the header text. */
    icon?: ReactNode;
    /** Whether it is open, when you control it. */
    open?: boolean;
    /** Whether it starts open. */
    defaultOpen?: boolean;
    /** Called when it opens or closes. */
    onOpenChange?: (open: boolean) => void;
    /** Greys it out and keeps it as it is. */
    disabled?: boolean;
    /** Heading level of the header, to fit the page's outline. */
    headingLevel?: 2 | 3 | 4 | 5 | 6;
    /** Keeps the content while it is closed, so that a form in it keeps what was typed. */
    keepMounted?: boolean;
}

/** A header that shows and hides the content under it. */
export const Expander = forwardRef<HTMLDivElement, ExpanderProps>(function Expander(props, ref) {
    const {
        title,
        description,
        icon,
        open: openProp,
        defaultOpen = false,
        onOpenChange,
        disabled,
        headingLevel = 3,
        keepMounted = false,
        platform: platformProp,
        className,
        children,
        ...rest
    } = useComponentProps('Expander', props);
    const platform = usePlatform(platformProp);
    const [open, setOpen] = useControlled(openProp, defaultOpen, onOpenChange);
    const id = useDomId();
    const own = useRef<HTMLDivElement>(null);
    const merged = useMergedRef(own, ref);
    const body = useRef<HTMLDivElement>(null);
    const mounted = usePresence(open, body, 'fadeIn', 'fadeOut', false);
    const Heading = `h${headingLevel}` as 'h3';
    return (
        <div
            {...rest}
            ref={merged}
            className={cx('hv-expander', className)}
            data-open={on(open)}
            data-platform={platform}
        >
            <Heading className="hv-expander-heading">
                <button
                    type="button"
                    id={`${id}-header`}
                    className="hv-expander-header"
                    aria-expanded={open}
                    aria-controls={mounted || keepMounted ? `${id}-body` : undefined}
                    disabled={disabled}
                    onClick={() => setOpen(!open)}
                >
                    {icon}
                    <span className="hv-expander-text">
                        {title}
                        {description && <small>{description}</small>}
                    </span>
                    <ChevronDownIcon size={14} className="hv-expander-arrow" />
                </button>
            </Heading>
            {(mounted || keepMounted) && (
                <div
                    ref={body}
                    hidden={!mounted}
                    id={`${id}-body`}
                    role="group"
                    aria-labelledby={`${id}-header`}
                    className="hv-expander-body"
                >
                    {children}
                </div>
            )}
        </div>
    );
});

/** One section of an {@link Accordion}. */
export interface AccordionItem {
    /** Unique id. */
    id: string;
    /** Header text. */
    title: ReactNode;
    /** Second line in the header. */
    description?: ReactNode;
    /** Content. */
    content: ReactNode;
    disabled?: boolean;
}

/** Props for {@link Accordion}. */
export interface AccordionProps
    extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'>, BaseProps {
    /** The sections. */
    items: AccordionItem[];
    /** Ids of the open sections, when you control them. */
    value?: string[];
    /** Ids of the sections that start open. */
    defaultValue?: string[];
    /** Called with the ids of the open sections. */
    onChange?: (value: string[]) => void;
    /** Lets several sections be open at once. */
    multiple?: boolean;
    /** Heading level of the headers. */
    headingLevel?: ExpanderProps['headingLevel'];
}

/** A stack of expanders where opening one closes the others, unless `multiple` is set. */
export const Accordion = forwardRef<HTMLDivElement, AccordionProps>(function Accordion(props, ref) {
    const {
        items,
        value: valueProp,
        defaultValue = [],
        onChange,
        multiple = false,
        headingLevel,
        platform,
        className,
        ...rest
    } = useComponentProps('Accordion', props);
    const [value, setValue] = useControlled(valueProp, defaultValue, onChange);
    return (
        <div {...rest} ref={ref} className={cx('hv-accordion', className)}>
            {items.map((item) => (
                <Expander
                    key={item.id}
                    title={item.title}
                    description={item.description}
                    disabled={item.disabled}
                    headingLevel={headingLevel}
                    platform={platform}
                    open={value.includes(item.id)}
                    onOpenChange={(open) => {
                        const others = multiple ? value.filter((id) => id !== item.id) : [];
                        setValue(open ? [...others, item.id] : others);
                    }}
                >
                    {item.content}
                </Expander>
            ))}
        </div>
    );
});
