'use client';
import {
    createContext,
    forwardRef,
    useContext,
    useEffect,
    useRef,
    useState,
    type ButtonHTMLAttributes,
    type HTMLAttributes,
    type KeyboardEvent,
    type MouseEvent,
    type PointerEvent,
    type ReactNode,
    type RefObject,
} from 'react';
import { CheckIcon, ChevronDownIcon, ChevronRightIcon } from '../icons/index.js';
import type { Placement, VirtualAnchor } from '../internal/position.js';
import { useRovingFocus } from '../internal/roving.js';
import { useTrigger, type TriggerElement } from '../internal/trigger.js';
import {
    cx,
    focusClicked,
    on,
    useControlled,
    useDomId,
    useMergedRef,
    type BaseProps,
    isRtl,
} from '../internal/util.js';
import { useComponentProps, usePlatform } from '../theme/context.js';
import type { Platform } from '../theme/createTheme.js';
import { Popup } from './base.js';

const MenuContext = createContext<{ close: () => void; platform: Platform } | null>(null);
const ITEMS = '[role^=menuitem]';

/** Props for {@link MenuList}. */
export interface MenuListProps {
    label?: string;
    labelledBy?: string;
    children?: ReactNode;
    id?: string;
    onKeyDown?: (e: KeyboardEvent<HTMLElement>) => void;
}

/** The list itself: roles, arrow keys and typeahead. */
function MenuList({ label, labelledBy, children, id, onKeyDown }: MenuListProps) {
    const ref = useRef<HTMLDivElement>(null);
    const roving = useRovingFocus(ref, { orientation: 'vertical', items: ITEMS, typeahead: true });
    return (
        <div
            ref={ref}
            id={id}
            role="menu"
            aria-label={label}
            aria-labelledby={label ? undefined : labelledBy}
            className="hv-menu-list"
            onFocus={roving.onFocus}
            onKeyDown={(e) => {
                onKeyDown?.(e);
                roving.onKeyDown(e);
            }}
        >
            {children}
        </div>
    );
}

interface MenuPopupProps extends MenuListProps {
    open: boolean;
    onClose: () => void;
    anchorRef: RefObject<Element | VirtualAnchor | null>;
    placement?: Placement;
    platform: Platform;
    className?: string;
    gap?: number;
    closeAll?: () => void;
}

/** The menu surface without a trigger. */
export function MenuPopup({
    open,
    onClose,
    anchorRef,
    placement = 'bottom-start',
    platform,
    className,
    gap = 2,
    closeAll,
    onKeyDown,
    ...list
}: MenuPopupProps) {
    const phone = platform === 'phone';
    return (
        <Popup
            open={open}
            onDismiss={onClose}
            anchorRef={anchorRef}
            placement={placement}
            platform={platform}
            gap={gap}
            scrim={phone}
            enter={phone ? 'swivelIn' : 'showPopup'}
            exit={phone ? 'swivelOut' : 'hidePopup'}
            className={cx('hv-menu', className)}
        >
            <MenuContext.Provider value={{ close: closeAll ?? onClose, platform }}>
                <MenuList
                    {...list}
                    onKeyDown={(e) => {
                        if (e.key === 'Tab') {
                            e.preventDefault();
                            (closeAll ?? onClose)();
                        }
                        onKeyDown?.(e);
                    }}
                />
            </MenuContext.Provider>
        </Popup>
    );
}

/** Props for {@link Menu}. */
export interface MenuProps extends BaseProps {
    /** The control that opens the menu. It must accept a ref. */
    trigger: TriggerElement;
    /** Accessible name. Defaults to the trigger's name. */
    label?: string;
    /** Whether the menu is open, when you control it. */
    open?: boolean;
    /** Whether it starts open. */
    defaultOpen?: boolean;
    /** Called when it opens or closes. */
    onOpenChange?: (open: boolean) => void;
    /** Preferred side and alignment. It flips when there is no room. */
    placement?: Placement;
    /** Extra class for the menu surface. */
    className?: string;
    /** `MenuItem`, `MenuDivider`, `MenuGroup` and `SubMenu` elements. */
    children?: ReactNode;
}

/** A list of commands opened from a control. On phones it takes the full width with large targets. */
export function Menu(props: MenuProps) {
    const {
        trigger,
        label,
        open: openProp,
        defaultOpen = false,
        onOpenChange,
        placement,
        platform: platformProp,
        className,
        children,
    } = useComponentProps('Menu', props);
    const platform = usePlatform(platformProp);
    const [open, setOpen] = useControlled(openProp, defaultOpen, onOpenChange);
    const anchor = useRef<HTMLElement>(null);
    const id = useDomId();
    const triggerId = useDomId(trigger.props.id as string | undefined);
    const el = useTrigger<HTMLElement>(
        trigger,
        {
            id: triggerId,
            'aria-haspopup': 'menu',
            'aria-expanded': open,
            'aria-controls': open ? id : undefined,
            onClick: (e: MouseEvent) => {
                focusClicked(e);
                setOpen(!open);
            },
            onKeyDown: (e: KeyboardEvent) => {
                if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                    e.preventDefault();
                    setOpen(true);
                }
            },
        },
        anchor,
    );
    return (
        <>
            {el}
            <MenuPopup
                id={id}
                open={open}
                onClose={() => setOpen(false)}
                anchorRef={anchor}
                placement={placement}
                platform={platform}
                label={label}
                labelledBy={triggerId}
                className={className}
            >
                {children}
            </MenuPopup>
        </>
    );
}

/** Props for {@link MenuItem}. */
export interface MenuItemProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onSelect'> {
    /** Called when the item is chosen. */
    onSelect?: () => void;
    /** Icon before the label. */
    icon?: ReactNode;
    /** Makes the item a toggle and shows its state. */
    checked?: boolean;
    /** Keyboard shortcut to show. It is not wired up for you. */
    shortcut?: string;
    /** Keeps the menu open after choosing, for toggles. */
    keepOpen?: boolean;
}

/** One command in a menu. */
export const MenuItem = forwardRef<HTMLButtonElement, MenuItemProps>(function MenuItem(
    { onSelect, icon, checked, shortcut, keepOpen, className, children, onClick, ...rest },
    ref,
) {
    const menu = useContext(MenuContext);
    return (
        <button
            type="button"
            {...rest}
            ref={ref}
            role={checked === undefined ? 'menuitem' : 'menuitemcheckbox'}
            aria-checked={checked}
            className={cx('hv-menu-item', className)}
            onPointerMove={(e) => {
                if (e.pointerType === 'mouse') e.currentTarget.focus({ preventScroll: true });
                rest.onPointerMove?.(e);
            }}
            onClick={(e) => {
                onClick?.(e);
                if (!keepOpen) menu?.close();
                onSelect?.();
            }}
        >
            {checked !== undefined && (
                <span className="hv-menu-check">{checked && <CheckIcon size={16} />}</span>
            )}
            {icon && <span className="hv-menu-icon">{icon}</span>}
            <span className="hv-menu-label">{children}</span>
            {shortcut && <kbd className="hv-menu-shortcut">{shortcut}</kbd>}
        </button>
    );
});

/** A line between groups of menu items. */
export function MenuDivider() {
    return <div role="separator" className="hv-menu-divider" />;
}

/** Props for {@link MenuGroup}. */
export interface MenuGroupProps {
    /** Heading above the group. */ label: string;
    /** `MenuItem` elements. */
    children?: ReactNode;
}
/** A labelled group of menu items. */
export function MenuGroup({ label, children }: MenuGroupProps) {
    const id = useDomId();
    return (
        <div role="group" aria-labelledby={id}>
            <div id={id} className="hv-menu-heading">
                {label}
            </div>
            {children}
        </div>
    );
}

/** Props for {@link SubMenu}. */
export interface SubMenuProps {
    /** The item's label. */
    label: string;
    /** Icon before the label. */
    icon?: ReactNode;
    /** Greys it out and keeps it closed. */
    disabled?: boolean;
    /** Items in the submenu. */
    children?: ReactNode;
}

/** A nested menu. It opens to the side on desktop and expands in place on phones. */
export function SubMenu({ label, icon, disabled, children }: SubMenuProps) {
    const parent = useContext(MenuContext);
    const platform = parent?.platform ?? 'desktop';
    const [open, setOpen] = useState(false);
    const anchor = useRef<HTMLButtonElement>(null);
    const id = useDomId();
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
    const phone = platform === 'phone';
    useEffect(() => () => clearTimeout(timer.current), []);
    useEffect(() => {
        if (!open || phone) return;
        const menu = anchor.current?.closest('[role=menu]');
        let closing: ReturnType<typeof setTimeout>;
        // Moving on to another item closes this menu, with time to cross one on the way into it.
        const onFocusIn = (e: FocusEvent) => {
            clearTimeout(closing);
            const target = e.target as Element;
            if (menu?.contains(target) && target !== anchor.current)
                closing = setTimeout(() => setOpen(false), 200);
        };
        document.addEventListener('focusin', onFocusIn);
        return () => {
            clearTimeout(closing);
            document.removeEventListener('focusin', onFocusIn);
        };
    }, [open, phone]);
    const item = (
        <button
            ref={anchor}
            type="button"
            role="menuitem"
            className="hv-menu-item"
            disabled={disabled}
            aria-haspopup={phone ? undefined : 'menu'}
            aria-expanded={open}
            aria-controls={open ? id : undefined}
            onClick={() => setOpen(phone ? !open : true)}
            onPointerMove={(e) => {
                if (e.pointerType === 'mouse' && !open)
                    e.currentTarget.focus({ preventScroll: true });
            }}
            onPointerEnter={(e) => {
                if (!phone && e.pointerType === 'mouse')
                    timer.current = setTimeout(() => setOpen(true), 250);
            }}
            onPointerLeave={() => clearTimeout(timer.current)}
            onKeyDown={(e) => {
                const forward = isRtl(e.currentTarget) ? 'ArrowLeft' : 'ArrowRight';
                if (e.key === forward) {
                    e.preventDefault();
                    setOpen(true);
                }
            }}
        >
            {icon && <span className="hv-menu-icon">{icon}</span>}
            <span className="hv-menu-label">{label}</span>
            <span className="hv-menu-more">
                {phone ? (
                    <ChevronDownIcon size={16} data-flip={on(open)} />
                ) : (
                    <ChevronRightIcon size={12} />
                )}
            </span>
        </button>
    );
    if (phone)
        return (
            <>
                {item}
                {open && (
                    <div id={id} role="group" aria-label={label} className="hv-menu-nested">
                        {children}
                    </div>
                )}
            </>
        );
    return (
        <>
            {item}
            <MenuPopup
                id={id}
                label={label}
                open={open}
                onClose={() => setOpen(false)}
                closeAll={() => {
                    setOpen(false);
                    parent?.close();
                }}
                anchorRef={anchor}
                placement={isRtl(anchor.current) ? 'left-start' : 'right-start'}
                gap={-2}
                platform="desktop"
                onKeyDown={(e) => {
                    const back = isRtl(e.currentTarget) ? 'ArrowRight' : 'ArrowLeft';
                    if (e.key === back) {
                        e.preventDefault();
                        e.stopPropagation();
                        setOpen(false);
                    }
                }}
            >
                {children}
            </MenuPopup>
        </>
    );
}

/** Props for {@link ContextMenu}. */
export interface ContextMenuProps extends HTMLAttributes<HTMLDivElement>, BaseProps {
    /** Menu items. */
    menu: ReactNode;
    /** Accessible name of the menu. */
    label: string;
    /** Called when it opens or closes. */
    onOpenChange?: (open: boolean) => void;
}

/** Opens a menu for the content inside it: right click, Shift+F10 or the Menu key, or press and hold on touch. */
export const ContextMenu = forwardRef<HTMLDivElement, ContextMenuProps>(
    function ContextMenu(props, ref) {
        const {
            menu,
            label,
            onOpenChange,
            platform: platformProp,
            className,
            children,
            ...rest
        } = useComponentProps('ContextMenu', props);
        const platform = usePlatform(platformProp);
        const [open, setOpenState] = useState(false);
        const setOpen = (next: boolean) => {
            if (next !== open) {
                setOpenState(next);
                onOpenChange?.(next);
            }
        };
        const area = useRef<HTMLDivElement>(null);
        const anchor = useRef<Element | VirtualAnchor | null>(null);
        const hold = useRef<{ timer: ReturnType<typeof setTimeout>; x: number; y: number }>(
            undefined,
        );
        const held = useRef(false);
        const openAt = (x: number, y: number) => {
            anchor.current =
                platform === 'phone'
                    ? area.current
                    : { getBoundingClientRect: () => new DOMRect(x, y, 0, 0) };
            setOpen(true);
        };
        const cancel = () => clearTimeout(hold.current?.timer);
        return (
            <>
                <div
                    {...rest}
                    ref={useMergedRef(area, ref)}
                    className={cx('hv-context-area', className)}
                    data-platform={platform}
                    onContextMenu={(e: MouseEvent<HTMLDivElement>) => {
                        rest.onContextMenu?.(e);
                        if (e.defaultPrevented) return;
                        e.preventDefault();
                        if (open) return;
                        if (e.clientX || e.clientY) openAt(e.clientX, e.clientY);
                        else {
                            anchor.current = (e.target as Element) ?? area.current;
                            setOpen(true);
                        }
                    }}
                    onPointerDown={(e: PointerEvent<HTMLDivElement>) => {
                        rest.onPointerDown?.(e);
                        held.current = false;
                        if (e.pointerType === 'mouse') return;
                        const { clientX: x, clientY: y } = e;
                        hold.current = {
                            x,
                            y,
                            timer: setTimeout(() => {
                                held.current = true;
                                openAt(x, y);
                            }, 500),
                        };
                    }}
                    onPointerMove={(e: PointerEvent<HTMLDivElement>) => {
                        rest.onPointerMove?.(e);
                        if (
                            hold.current &&
                            Math.hypot(e.clientX - hold.current.x, e.clientY - hold.current.y) > 10
                        )
                            cancel();
                    }}
                    onPointerUp={(e: PointerEvent<HTMLDivElement>) => {
                        rest.onPointerUp?.(e);
                        cancel();
                    }}
                    onPointerCancel={(e: PointerEvent<HTMLDivElement>) => {
                        rest.onPointerCancel?.(e);
                        cancel();
                    }}
                    onClickCapture={(e: MouseEvent<HTMLDivElement>) => {
                        if (held.current) {
                            held.current = false;
                            e.preventDefault();
                            e.stopPropagation();
                        }
                    }}
                >
                    {children}
                </div>
                <MenuPopup
                    open={open}
                    onClose={() => setOpen(false)}
                    anchorRef={anchor}
                    platform={platform}
                    label={label}
                >
                    {menu}
                </MenuPopup>
            </>
        );
    },
);
