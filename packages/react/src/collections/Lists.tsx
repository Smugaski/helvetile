'use client';
import {
    createElement,
    forwardRef,
    useCallback,
    useMemo,
    useRef,
    useState,
    type CSSProperties,
    type HTMLAttributes,
    type KeyboardEvent,
    type MouseEvent,
    type ReactNode,
    type Ref,
} from 'react';
import { CheckIcon } from '../icons/index.js';
import {
    clamp,
    cx,
    on,
    useControlled,
    useDomId,
    useIsoLayoutEffect,
    useMergedRef,
    type BaseProps,
    isRtl,
} from '../internal/util.js';
import { chain, tiltHandlers } from '../motion/tilt-effect.js';
import { Modal } from '../overlays/base.js';
import { PlatformScope, useComponentProps, usePlatform } from '../theme/context.js';

/** Props for {@link List}. */
export interface ListProps extends HTMLAttributes<HTMLUListElement>, BaseProps {
    /** `ListItem` elements. */
    children?: ReactNode;
}

/** A simple list of rows. Use `ListView` for selection or long lists. */
export const List = forwardRef<HTMLUListElement, ListProps>(function List(props, ref) {
    const {
        platform: platformProp,
        className,
        children,
        ...rest
    } = useComponentProps('List', props);
    const platform = usePlatform(platformProp);
    return (
        <ul
            {...rest}
            ref={ref}
            // Safari drops list semantics from unstyled lists unless the role is explicit.
            role="list"
            className={cx('hv-list', className)}
            data-platform={platform}
        >
            <PlatformScope platform={platform}>{children}</PlatformScope>
        </ul>
    );
});

/** Props for {@link ListItem}. */
export interface ListItemProps extends Omit<HTMLAttributes<HTMLElement>, 'title'>, BaseProps {
    /** First line. */
    title: ReactNode;
    /** Second line. */
    description?: ReactNode;
    /** Picture or icon before the text. */
    start?: ReactNode;
    /** Content after the text, such as a time or a switch. */
    end?: ReactNode;
    /** Makes the row a link. */
    href?: string;
    /** Greys it out and stops it from being pressed. */
    disabled?: boolean;
}

/** One row of a {@link List}. With `href` or `onClick` the whole row can be pressed. */
export const ListItem = forwardRef<HTMLElement, ListItemProps>(function ListItem(props, ref) {
    const {
        title,
        description,
        start,
        end,
        href,
        disabled,
        platform: platformProp,
        className,
        ...rest
    } = props;
    const platform = usePlatform(platformProp);
    const interactive = !!(href || rest.onClick);
    let element = 'div';
    if (href && !disabled) element = 'a';
    else if (interactive) element = 'button';
    return (
        <li>
            {createElement(
                element,
                {
                    ...rest,
                    ...chain(tiltHandlers(interactive && platform === 'phone'), rest),
                    ref,
                    href: element === 'a' ? href : undefined,
                    type: element === 'button' ? 'button' : undefined,
                    disabled: element === 'button' ? disabled : undefined,
                    className: cx('hv-list-item', className),
                    'data-platform': platform,
                },
                start && <span className="hv-list-start">{start}</span>,
                <span className="hv-list-text">
                    <span className="hv-list-title">{title}</span>
                    {description && <span className="hv-list-description">{description}</span>}
                </span>,
                end && <span className="hv-list-end">{end}</span>,
            )}
        </li>
    );
});

/** Props for {@link ListView}. */
export interface ListViewProps<T>
    extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'onSelect'>, BaseProps {
    /** The data. */
    items: T[];
    /** Draws one item. */
    renderItem: (item: T, index: number) => ReactNode;
    /** Unique id of an item. */
    getId: (item: T, index: number) => string;
    /** Accessible name. */
    label: string;
    /** How many items can be selected. */
    selectionMode?: 'none' | 'single' | 'multiple';
    /** Ids of the selected items, when you control them. */
    selected?: string[];
    /** Ids selected at the start. */
    defaultSelected?: string[];
    /** Called with the ids of the selected items. */
    onSelectedChange?: (ids: string[]) => void;
    /** Called when an item is opened, by Enter, or by a click when nothing can be selected. */
    onItemInvoke?: (item: T, index: number) => void;
    /** Rows, or a grid that fits as many columns as it can. */
    layout?: 'list' | 'grid';
    /** Height of every item in pixels. Setting it lets long lists draw only what is on screen. */
    itemHeight?: number;
    /** Least width of a grid column in pixels. */
    itemWidth?: number;
    /** Shown when there are no items. */
    empty?: ReactNode;
    /** Points at the scrolling element. */
    ref?: Ref<HTMLDivElement>;
}

/** Rows drawn above and below the visible ones, so fast scrolling shows no gaps. */
const OVERSCAN = 4;

/**
 * A list or grid with selection. Arrow keys move, Space selects and Enter opens. Shift extends
 * the selection and Ctrl toggles one item. Give it a height, and `itemHeight` for long lists.
 */
export const ListView = forwardRef(function ListView(
    props: ListViewProps<unknown>,
    ref: Ref<HTMLDivElement>,
) {
    const {
        items,
        renderItem,
        getId,
        label,
        selectionMode = 'none',
        selected: selectedProp,
        defaultSelected = [],
        onSelectedChange,
        onItemInvoke,
        layout = 'list',
        itemHeight,
        itemWidth = 200,
        empty,
        platform: platformProp,
        className,
        ...rest
    } = useComponentProps('ListView', props);
    const platform = usePlatform(platformProp);
    const own = useRef<HTMLDivElement>(null);
    const merged = useMergedRef(own, ref);
    const id = useDomId();
    const [selected, setSelected] = useControlled(selectedProp, defaultSelected, onSelectedChange);
    const [active, setActive] = useState(0);
    const [focused, setFocused] = useState(false);
    const anchor = useRef(0);
    const [view, setView] = useState({ top: 0, height: 600, width: 0 });
    const interactive = selectionMode !== 'none' || !!onItemInvoke;
    const current = clamp(active, 0, Math.max(0, items.length - 1));

    useIsoLayoutEffect(() => {
        const el = own.current!;
        const update = () =>
            setView((old) => {
                const next = {
                    top: el.scrollTop,
                    height: el.clientHeight || old.height,
                    width: el.clientWidth,
                };
                const same =
                    next.top === old.top && next.height === old.height && next.width === old.width;
                return same ? old : next;
            });
        update();
        const observer = new ResizeObserver(update);
        observer.observe(el);
        el.addEventListener('scroll', update, { passive: true });
        return () => {
            observer.disconnect();
            el.removeEventListener('scroll', update);
        };
    }, []);

    const columns = layout === 'grid' ? Math.max(1, Math.floor(view.width / itemWidth)) : 1;
    const rows = Math.ceil(items.length / columns);
    let from = 0;
    let to = items.length;
    if (itemHeight) {
        from = clamp(Math.floor(view.top / itemHeight) - OVERSCAN, 0, rows) * columns;
        const lastRow = Math.ceil((view.top + view.height) / itemHeight) + OVERSCAN;
        to = Math.min(items.length, lastRow * columns);
    }
    const visible = [];
    for (let i = from; i < to; i++) visible.push(i);
    // The active item is always drawn, because aria-activedescendant has to point at something.
    if (interactive && items.length && (current < from || current >= to)) visible.push(current);

    const reveal = (index: number) => {
        const el = own.current!;
        if (!itemHeight) {
            document.getElementById(`${id}-${index}`)?.scrollIntoView({ block: 'nearest' });
            return;
        }
        const top = Math.floor(index / columns) * itemHeight;
        if (top < el.scrollTop) el.scrollTop = top;
        else if (top + itemHeight > el.scrollTop + el.clientHeight)
            el.scrollTop = top + itemHeight - el.clientHeight;
    };
    const ids = useMemo(() => items.map((item, i) => getId(item, i)), [items, getId]);
    const chosen = useMemo(() => new Set(selected), [selected]);

    const select = useCallback(
        (index: number, how: 'only' | 'toggle' | 'range') => {
            const key = ids[index];
            if (selectionMode === 'none' || key === undefined) return;
            if (how === 'range' && selectionMode === 'multiple') {
                const [a, b] = [Math.min(anchor.current, index), Math.max(anchor.current, index)];
                setSelected(ids.slice(a, b + 1));
                return;
            }
            anchor.current = index;
            if (how === 'toggle' && selected.includes(key))
                setSelected(selected.filter((s) => s !== key));
            else if (how === 'toggle' && selectionMode === 'multiple')
                setSelected([...selected, key]);
            else setSelected([key]);
        },
        [ids, selected, selectionMode, setSelected],
    );

    const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
        rest.onKeyDown?.(e);
        if (e.defaultPrevented || e.target !== e.currentTarget || !items.length) return;
        // A click leaves the outline off; the first key turns it on.
        if (e.key.length > 1 && !['Shift', 'Control', 'Alt', 'Meta'].includes(e.key))
            setFocused(true);
        const rtl = isRtl(e.currentTarget);
        const page = itemHeight ? Math.max(1, Math.floor(view.height / itemHeight)) * columns : 10;
        const moves: Record<string, number> = {
            ArrowDown: current + columns,
            ArrowUp: current - columns,
            Home: 0,
            End: items.length - 1,
            PageDown: current + page,
            PageUp: current - page,
        };
        if (columns > 1) {
            moves.ArrowRight = current + (rtl ? -1 : 1);
            moves.ArrowLeft = current + (rtl ? 1 : -1);
        }
        const target = moves[e.key];
        if (target !== undefined) {
            e.preventDefault();
            const next = clamp(target, 0, items.length - 1);
            setActive(next);
            reveal(next);
            if (e.shiftKey) select(next, 'range');
            else anchor.current = next;
        } else if (e.key === ' ') {
            e.preventDefault();
            select(current, e.shiftKey ? 'range' : 'toggle');
        } else if (e.key === 'Enter') {
            e.preventDefault();
            onItemInvoke?.(items[current], current);
        } else if (e.key === 'a' && (e.ctrlKey || e.metaKey) && selectionMode === 'multiple') {
            e.preventDefault();
            setSelected(ids);
        }
    };
    const onItemClick = (e: MouseEvent, index: number) => {
        setActive(index);
        if (selectionMode === 'none') return onItemInvoke?.(items[index], index);
        if (e.shiftKey) return select(index, 'range');
        // Touch has no modifier keys, so a tap adds to or removes from a multiple selection.
        const toggles = e.ctrlKey || e.metaKey || platform === 'phone';
        select(index, selectionMode === 'multiple' && toggles ? 'toggle' : 'only');
    };

    const place = (index: number): CSSProperties | undefined => {
        if (!itemHeight) return undefined;
        const column = index % columns;
        return {
            position: 'absolute',
            blockSize: itemHeight,
            inlineSize: `${100 / columns}%`,
            insetInlineStart: `${(column * 100) / columns}%`,
            insetBlockStart: Math.floor(index / columns) * itemHeight,
        };
    };
    const inner: CSSProperties = {};
    if (itemHeight) Object.assign(inner, { position: 'relative', blockSize: rows * itemHeight });
    else if (layout === 'grid')
        Object.assign(inner, {
            display: 'grid',
            gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, ${itemWidth}px), 1fr))`,
        });

    if (!items.length) {
        return (
            <div
                {...rest}
                ref={merged}
                className={cx('hv-list-view', className)}
                data-platform={platform}
            >
                <div className="hv-list-empty">{empty}</div>
            </div>
        );
    }
    return (
        <div
            {...rest}
            ref={merged}
            role={interactive ? 'listbox' : 'list'}
            aria-label={label}
            aria-multiselectable={selectionMode === 'multiple' || undefined}
            aria-activedescendant={interactive ? `${id}-${current}` : undefined}
            tabIndex={0}
            className={cx('hv-list-view', className)}
            data-platform={platform}
            data-layout={layout}
            onKeyDown={interactive ? onKeyDown : rest.onKeyDown}
            onFocus={(e) => {
                rest.onFocus?.(e);
                if (e.target === e.currentTarget) setFocused(e.target.matches(':focus-visible'));
            }}
            onBlur={(e) => {
                rest.onBlur?.(e);
                setFocused(false);
            }}
        >
            <div role="presentation" style={inner}>
                {visible.map((i) => {
                    const isSelected = chosen.has(ids[i]!);
                    return (
                        <div
                            key={ids[i]}
                            id={`${id}-${i}`}
                            role={interactive ? 'option' : 'listitem'}
                            aria-selected={selectionMode === 'none' ? undefined : isSelected}
                            aria-posinset={i + 1}
                            aria-setsize={items.length}
                            className="hv-list-cell"
                            data-interactive={on(interactive)}
                            data-active={on(focused && i === current)}
                            style={place(i)}
                            onClick={interactive ? (e) => onItemClick(e, i) : undefined}
                            onDoubleClick={
                                selectionMode === 'none'
                                    ? undefined
                                    : () => onItemInvoke?.(items[i], i)
                            }
                        >
                            {renderItem(items[i], i)}
                            {isSelected && (
                                <span className="hv-list-mark">
                                    <CheckIcon size={12} />
                                </span>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}) as <T>(props: ListViewProps<T>) => ReactNode;

/** Props for {@link LongListSelector}. */
export interface LongListSelectorProps<T>
    extends Omit<HTMLAttributes<HTMLDivElement>, 'children'>, BaseProps {
    /** The data, in the order to show it. */
    items: T[];
    /** Text of an item, used for its row and its group. */
    getLabel: (item: T) => string;
    /** Unique id of an item. Defaults to its text. */
    getId?: (item: T) => string;
    /** Group of an item. Defaults to the first letter, or `#` for anything else. */
    getGroup?: (item: T) => string;
    /** Every group in the jump list, including empty ones. Defaults to `#` and A to Z. */
    groups?: string[];
    /** Draws a row. Defaults to its text. */
    renderItem?: (item: T) => ReactNode;
    /** Called when a row is chosen. */
    onItemClick?: (item: T) => void;
    /** Accessible name. */
    label: string;
    /** Accessible name of the jump list. */
    jumpLabel?: string;
    /** Points at the scrolling element. */
    ref?: Ref<HTMLDivElement>;
}

const ALPHABET = ['#', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];

/** The default group: a plain capital letter, without accents. */
function firstLetter(text: string): string {
    const letter = text.trim().normalize('NFD').charAt(0).toUpperCase();
    return /[A-Z]/.test(letter) ? letter : '#';
}

/** A long grouped list with sticky headers. Pressing a header opens a jump list of every group. */
export const LongListSelector = forwardRef(function LongListSelector(
    props: LongListSelectorProps<unknown>,
    ref: Ref<HTMLDivElement>,
) {
    const {
        items,
        getLabel,
        getId = getLabel,
        getGroup = (item: unknown) => firstLetter(getLabel(item)),
        groups = ALPHABET,
        renderItem = getLabel,
        onItemClick,
        label,
        jumpLabel = 'Jump to',
        platform: platformProp,
        className,
        ...rest
    } = useComponentProps('LongListSelector', props);
    const platform = usePlatform(platformProp);
    const id = useDomId();
    const [jumping, setJumping] = useState(false);
    const byGroup = new Map<string, unknown[]>();
    for (const item of items) {
        const group = getGroup(item);
        const members = byGroup.get(group);
        if (members) members.push(item);
        else byGroup.set(group, [item]);
    }
    // Groups the caller did not list still show, after the ones that were.
    const order = [...groups, ...[...byGroup.keys()].filter((g) => !groups.includes(g))];
    const headerId = (group: string) => `${id}-${order.indexOf(group)}`;
    const jump = (group: string) => {
        setJumping(false);
        // Wait for the jump list to give focus back before moving it on.
        requestAnimationFrame(() => {
            const header = document.getElementById(headerId(group));
            // The header sticks to the top, so it may already count as in view. Its group does not.
            header?.parentElement?.scrollIntoView({ block: 'start' });
            header?.querySelector('button')?.focus({ preventScroll: true });
        });
    };
    return (
        <div
            {...rest}
            ref={ref}
            role="region"
            aria-label={label}
            className={cx('hv-long-list', className)}
            data-platform={platform}
        >
            {order
                .filter((group) => byGroup.has(group))
                .map((group) => (
                    <section key={group} aria-labelledby={headerId(group)}>
                        <h3 id={headerId(group)} className="hv-long-header">
                            <button
                                type="button"
                                aria-haspopup="dialog"
                                aria-expanded={jumping}
                                onClick={() => setJumping(true)}
                            >
                                {group}
                            </button>
                        </h3>
                        <ul role="list">
                            {byGroup.get(group)!.map((item) => (
                                <li key={getId(item)}>
                                    {onItemClick ? (
                                        <button
                                            type="button"
                                            className="hv-long-item"
                                            onClick={() => onItemClick(item)}
                                        >
                                            {renderItem(item)}
                                        </button>
                                    ) : (
                                        <div className="hv-long-item">{renderItem(item)}</div>
                                    )}
                                </li>
                            ))}
                        </ul>
                    </section>
                ))}
            <Modal
                open={jumping}
                onDismiss={() => setJumping(false)}
                aria-label={jumpLabel}
                platform={platform}
                enter="swivelIn"
                exit="swivelOut"
                scrimClass="hv-jump-scrim"
                className="hv-jump-list"
            >
                {order.map((group) => (
                    <button
                        key={group}
                        type="button"
                        className="hv-jump-tile"
                        disabled={!byGroup.has(group)}
                        onClick={() => jump(group)}
                    >
                        {group}
                    </button>
                ))}
            </Modal>
        </div>
    );
}) as <T>(props: LongListSelectorProps<T>) => ReactNode;
