'use client';
import {
    forwardRef,
    useRef,
    useState,
    type AnchorHTMLAttributes,
    type HTMLAttributes,
    type ReactNode,
} from 'react';
import { MenuIcon, MoreIcon } from '../icons/index.js';
import { useDismiss } from '../internal/overlay.js';
import { useRovingFocus } from '../internal/roving.js';
import {
    cx,
    on,
    useControlled,
    useDomId,
    useIsoLayoutEffect,
    useMergedRef,
    type BaseProps,
} from '../internal/util.js';
import { Modal } from '../overlays/base.js';
import { Menu, MenuItem } from '../overlays/Menu.js';
import { useComponentProps, usePlatform } from '../theme/context.js';

/** A command in an `AppBar` or `ToolBar`. */
export interface Command {
    /** Unique id. */
    id: string;
    /** Text under the icon, and the accessible name. */
    label: string;
    /** Icon inside the ring. */
    icon?: ReactNode;
    /** Called when the command is chosen. */
    onClick?: () => void;
    disabled?: boolean;
    /** Makes the command a toggle and shows its state. */
    pressed?: boolean;
}

/** Props for {@link AppBar}. */
export interface AppBarProps extends HTMLAttributes<HTMLDivElement>, BaseProps {
    /** Main commands. Phones show the first four as circles. */
    commands?: Command[];
    /** Less used commands: on the far side on desktop, and in the raised menu on phones. */
    secondaryCommands?: Command[];
    /** Edge of the screen or container to sit on. */
    position?: 'top' | 'bottom';
    /** Stays at the edge of the screen instead of its place in the page. */
    fixed?: boolean;
    /** Shows only the dots until opened. */
    minimal?: boolean;
    /** Accessible name of the bar. */
    label?: string;
    /** Accessible name of the button with the dots. */
    moreLabel?: string;
}

/** Circles the phone's bar has room for. */
const PHONE_SLOTS = 4;

/**
 * Commands for the current page. Desktop shows ringed icons with labels. Phones show up to four
 * circles, and the dots raise the bar to show labels and the remaining commands.
 */
export const AppBar = forwardRef<HTMLDivElement, AppBarProps>(function AppBar(props, ref) {
    const {
        commands = [],
        secondaryCommands = [],
        position = 'bottom',
        fixed = false,
        minimal = false,
        label = 'Commands',
        moreLabel = 'More commands',
        platform: platformProp,
        className,
        children,
        ...rest
    } = useComponentProps('AppBar', props);
    const platform = usePlatform(platformProp);
    const phone = platform === 'phone';
    const own = useRef<HTMLDivElement>(null);
    const merged = useMergedRef(own, ref);
    const [open, setOpen] = useState(false);
    const roving = useRovingFocus(own, { orientation: phone && open ? 'both' : 'horizontal' });
    const id = useDomId();
    const circles = phone ? commands.slice(0, PHONE_SLOTS) : commands;
    const list = phone ? [...commands.slice(PHONE_SLOTS), ...secondaryCommands] : [];
    const collapsible = phone || minimal;
    const more = useRef<HTMLButtonElement>(null);
    const close = () => {
        // The commands go away with the raised bar, so their focus moves to the dots first.
        const now = document.activeElement;
        const leaving = minimal ? own.current : document.getElementById(id);
        if (open && collapsible && leaving?.contains(now)) more.current?.focus();
        setOpen(false);
    };
    useDismiss({ open: open && collapsible, onDismiss: close, refs: [own] });

    const run = (command: Command) => {
        close();
        command.onClick?.();
    };
    const circle = (command: Command) => (
        <button
            key={command.id}
            type="button"
            data-roving=""
            className="hv-command"
            aria-label={command.label}
            aria-pressed={command.pressed}
            disabled={command.disabled}
            onClick={() => run(command)}
        >
            {command.icon && <span className="hv-command-ring">{command.icon}</span>}
            <span className="hv-command-label" aria-hidden="true">
                {command.label}
            </span>
        </button>
    );
    const showCircles = !minimal || open;
    return (
        <div
            {...rest}
            ref={merged}
            role="toolbar"
            aria-label={label}
            className={cx('hv-app-bar', className)}
            data-platform={platform}
            data-position={position}
            data-fixed={on(fixed)}
            data-open={on(open)}
            data-minimal={on(minimal && !open)}
            onKeyDown={(e) => {
                rest.onKeyDown?.(e);
                roving.onKeyDown(e);
            }}
            onFocus={(e) => {
                rest.onFocus?.(e);
                roving.onFocus(e);
            }}
        >
            <div className="hv-app-bar-row">
                {!phone && showCircles && secondaryCommands.length > 0 && (
                    <div className="hv-app-bar-group">{secondaryCommands.map(circle)}</div>
                )}
                {children}
                <div className="hv-app-bar-group hv-app-bar-main">
                    {showCircles && circles.map(circle)}
                </div>
                {collapsible && (
                    <button
                        ref={more}
                        type="button"
                        data-roving=""
                        className="hv-app-bar-more"
                        aria-label={moreLabel}
                        aria-expanded={open}
                        aria-controls={open && list.length ? id : undefined}
                        onClick={() => setOpen(!open)}
                    >
                        <MoreIcon />
                    </button>
                )}
            </div>
            {open && list.length > 0 && (
                <div id={id} className="hv-app-bar-list">
                    {list.map((command) => (
                        <button
                            key={command.id}
                            type="button"
                            data-roving=""
                            className="hv-app-bar-item"
                            aria-pressed={command.pressed}
                            disabled={command.disabled}
                            onClick={() => run(command)}
                        >
                            {command.label}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
});

/** Props for {@link ToolBar}. */
export interface ToolBarProps extends HTMLAttributes<HTMLDivElement>, BaseProps {
    /** Commands, most important first. The ones that do not fit move into a menu. */
    commands: Command[];
    /** Accessible name of the toolbar. */
    label?: string;
    /** Accessible name of the overflow menu's button. */
    moreLabel?: string;
}

/** Inline commands for part of a page. It measures itself and moves what does not fit to a menu. */
export const ToolBar = forwardRef<HTMLDivElement, ToolBarProps>(function ToolBar(props, ref) {
    const {
        commands,
        label = 'Tools',
        moreLabel = 'More tools',
        platform: platformProp,
        className,
        ...rest
    } = useComponentProps('ToolBar', props);
    const platform = usePlatform(platformProp);
    const own = useRef<HTMLDivElement>(null);
    const merged = useMergedRef(own, ref);
    const measure = useRef<HTMLDivElement>(null);
    const [fit, setFit] = useState(commands.length);
    const roving = useRovingFocus(own);
    useIsoLayoutEffect(() => {
        const update = () => {
            const room = own.current?.clientWidth ?? 0;
            const sizes = [...(measure.current?.children ?? [])].map(
                (el) => (el as HTMLElement).offsetWidth,
            );
            const total = sizes.reduce((a, b) => a + b, 0);
            if (!room || total <= room) return setFit(commands.length);
            const moreWidth = 48;
            let used = moreWidth;
            const count = sizes.findIndex((size) => (used += size) > room);
            setFit(Math.max(0, count));
        };
        update();
        const observer = new ResizeObserver(update);
        observer.observe(own.current!);
        return () => observer.disconnect();
    }, [commands]);
    const face = (command: Command) => (
        <>
            {command.icon}
            <span>{command.label}</span>
        </>
    );
    const hidden = commands.slice(fit);
    return (
        <div
            {...rest}
            ref={merged}
            role="toolbar"
            aria-label={label}
            className={cx('hv-tool-bar', className)}
            data-platform={platform}
            onKeyDown={(e) => {
                rest.onKeyDown?.(e);
                roving.onKeyDown(e);
            }}
            onFocus={(e) => {
                rest.onFocus?.(e);
                roving.onFocus(e);
            }}
        >
            {commands.slice(0, fit).map((command) => (
                <button
                    key={command.id}
                    type="button"
                    data-roving=""
                    className="hv-tool"
                    aria-pressed={command.pressed}
                    disabled={command.disabled}
                    onClick={command.onClick}
                >
                    {face(command)}
                </button>
            ))}
            {hidden.length > 0 && (
                <Menu
                    label={moreLabel}
                    placement="bottom-end"
                    platform={platform}
                    trigger={
                        <button
                            type="button"
                            data-roving=""
                            className="hv-tool hv-tool-more"
                            aria-label={moreLabel}
                        >
                            <MoreIcon />
                        </button>
                    }
                >
                    {hidden.map((command) => (
                        <MenuItem
                            key={command.id}
                            icon={command.icon}
                            checked={command.pressed}
                            disabled={command.disabled}
                            onSelect={command.onClick}
                        >
                            {command.label}
                        </MenuItem>
                    ))}
                </Menu>
            )}
            <div ref={measure} className="hv-tool-measure" aria-hidden="true">
                {commands.map((command) => (
                    <span key={command.id} className="hv-tool">
                        {face(command)}
                    </span>
                ))}
            </div>
        </div>
    );
});

/** A destination in a `NavBar`. */
export interface NavItem extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children'> {
    /** Unique id. */
    id: string;
    /** Text of the link. */
    label: string;
    /** Icon before the text. */
    icon?: ReactNode;
    /** Marks the page being shown. */
    current?: boolean;
}

/** Props for {@link NavBar}. */
export interface NavBarProps extends HTMLAttributes<HTMLElement>, BaseProps {
    /** Top-level destinations. */
    items: NavItem[];
    /** Name of the app or a logo, before the links. */
    brand?: ReactNode;
    /** Content after the links, such as a search box. */
    end?: ReactNode;
    /** Accessible name of the navigation. */
    label?: string;
    /** Accessible name of the phone's menu button. */
    menuLabel?: string;
}

/** Top-level navigation: a strip of links on desktop, and a menu button with a full page on phones. */
export const NavBar = forwardRef<HTMLElement, NavBarProps>(function NavBar(props, ref) {
    const {
        items,
        brand,
        end,
        label = 'Main',
        menuLabel = 'Menu',
        platform: platformProp,
        className,
        ...rest
    } = useComponentProps('NavBar', props);
    const platform = usePlatform(platformProp);
    const phone = platform === 'phone';
    const [open, setOpen] = useState(false);
    const links = items.map(
        ({ id, label: text, icon, current, onClick, className: own, ...link }) => (
            <li key={id}>
                <a
                    {...link}
                    className={cx('hv-nav-link', own)}
                    aria-current={current ? 'page' : undefined}
                    onClick={(e) => {
                        onClick?.(e);
                        setOpen(false);
                    }}
                >
                    {icon}
                    <span>{text}</span>
                </a>
            </li>
        ),
    );
    return (
        <nav
            aria-label={label}
            {...rest}
            ref={ref}
            className={cx('hv-nav-bar', className)}
            data-platform={platform}
        >
            {phone && (
                <button
                    type="button"
                    className="hv-nav-toggle"
                    aria-label={menuLabel}
                    aria-haspopup="dialog"
                    aria-expanded={open}
                    onClick={() => setOpen(true)}
                >
                    <MenuIcon />
                </button>
            )}
            {brand && <div className="hv-nav-brand">{brand}</div>}
            {!phone && <ul className="hv-nav-list">{links}</ul>}
            {end && <div className="hv-nav-end">{end}</div>}
            <Modal
                open={open && phone}
                onDismiss={() => setOpen(false)}
                aria-label={menuLabel}
                platform={platform}
                enter="panelInStart"
                exit="panelOutStart"
                scrimClass="hv-pane-scrim"
                className="hv-nav-pane"
            >
                <ul className="hv-nav-list">{links}</ul>
            </Modal>
        </nav>
    );
});

/** Props for {@link SplitView}. */
export interface SplitViewProps extends HTMLAttributes<HTMLDivElement>, BaseProps {
    /** Content of the pane, usually navigation. */
    pane: ReactNode;
    /** Accessible name of the pane. */
    paneLabel: string;
    /** Whether the pane is open, when you control it. */
    open?: boolean;
    /** Whether the pane starts open. */
    defaultOpen?: boolean;
    /** Called when the pane opens or closes. */
    onOpenChange?: (open: boolean) => void;
    /** `inline` pushes the content aside. `overlay` covers it. Phones always overlay. */
    mode?: 'inline' | 'overlay';
    /** Pane width in pixels. */
    paneWidth?: number;
    /** Leaves a 48px strip when closed, wide enough for icons. Desktop only. */
    compact?: boolean;
}

/** A page with a pane at its start edge. */
export const SplitView = forwardRef<HTMLDivElement, SplitViewProps>(function SplitView(props, ref) {
    const {
        pane,
        paneLabel,
        open: openProp,
        defaultOpen = false,
        onOpenChange,
        mode = 'inline',
        paneWidth = 320,
        compact = false,
        platform: platformProp,
        className,
        children,
        ...rest
    } = useComponentProps('SplitView', props);
    const platform = usePlatform(platformProp);
    const [open, setOpen] = useControlled(openProp, defaultOpen, onOpenChange);
    const phone = platform === 'phone';
    const overlay = phone || mode === 'overlay';
    const strip = compact && !phone;
    return (
        <div {...rest} ref={ref} className={cx('hv-split', className)} data-platform={platform}>
            {((open && !overlay) || strip) && (
                <aside
                    aria-label={paneLabel}
                    className="hv-split-pane"
                    data-compact={on(strip && (!open || overlay))}
                    style={{ inlineSize: open && !overlay ? paneWidth : 48 }}
                >
                    {pane}
                </aside>
            )}
            <div className="hv-split-content">{children}</div>
            <Modal
                open={open && overlay}
                onDismiss={() => setOpen(false)}
                aria-label={paneLabel}
                platform={platform}
                enter="panelInStart"
                exit="panelOutStart"
                scrimClass="hv-pane-scrim"
                className="hv-split-pane hv-split-overlay"
                style={{ inlineSize: `min(${paneWidth}px, 88vw)` }}
            >
                {pane}
            </Modal>
        </div>
    );
});
