'use client';
import {
    createContext,
    forwardRef,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
    type HTMLAttributes,
    type ReactNode,
} from 'react';
import {
    CheckCircleIcon,
    CloseIcon,
    ErrorCircleIcon,
    InfoIcon,
    WarningIcon,
} from '../icons/index.js';
import { Portal } from '../internal/Portal.js';
import { swiped, useSwipe } from '../internal/swipe.js';
import { cx, type BaseProps } from '../internal/util.js';
import { usePresence } from '../motion/Transition.js';
import { useComponentProps, usePlatform } from '../theme/context.js';
import type { Platform, PlatformSetting } from '../theme/createTheme.js';

/** How serious a message is. */
export type Severity = 'info' | 'success' | 'warning' | 'error';
const icons = {
    info: InfoIcon,
    success: CheckCircleIcon,
    warning: WarningIcon,
    error: ErrorCircleIcon,
};
const names = { info: 'Information', success: 'Success', warning: 'Warning', error: 'Error' };

/** Props for {@link MessageBar}. */
export interface MessageBarProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'>, BaseProps {
    /** Sets the icon, colour and announcement. */
    severity?: Severity;
    /** Bold first line. */
    title?: ReactNode;
    /** Shows a close button and is called when it is pressed. */
    onDismiss?: () => void;
    /** Buttons or links after the text. */
    actions?: ReactNode;
    /** Accessible name of the close button. */
    dismissLabel?: string;
    /** Accessible name of the severity icon. */
    severityLabel?: string;
}

/** A message that stays in the page until it is dealt with. */
export const MessageBar = forwardRef<HTMLDivElement, MessageBarProps>(
    function MessageBar(props, ref) {
        const {
            severity = 'info',
            title,
            onDismiss,
            actions,
            dismissLabel = 'Dismiss',
            severityLabel,
            platform,
            className,
            children,
            ...rest
        } = useComponentProps('MessageBar', props);
        const Icon = icons[severity];
        return (
            <div
                role={severity === 'error' || severity === 'warning' ? 'alert' : 'status'}
                {...rest}
                ref={ref}
                className={cx('hv-message-bar', className)}
                data-severity={severity}
                data-platform={usePlatform(platform)}
            >
                <Icon
                    label={severityLabel ?? names[severity as Severity]}
                    className="hv-message-icon"
                />
                <div className="hv-message-text">
                    {title && <strong>{title}</strong>}
                    {children && <div>{children}</div>}
                </div>
                {actions && <div className="hv-message-actions">{actions}</div>}
                {onDismiss && (
                    <button
                        type="button"
                        className="hv-close"
                        aria-label={dismissLabel}
                        onClick={onDismiss}
                    >
                        <CloseIcon size={14} />
                    </button>
                )}
            </div>
        );
    },
);

/** What a toast shows and how long it stays. */
export interface ToastOptions {
    /** Bold first line. */
    title: string;
    /** Second line. */
    message?: string;
    /** Icon or small image. */
    icon?: ReactNode;
    /** Errors interrupt screen readers; other toasts wait their turn. */
    severity?: Severity;
    /** Milliseconds on screen. 0 keeps the toast until it is dismissed. */
    duration?: number;
    /** Called when the toast is pressed. */
    onClick?: () => void;
    /** A button after the text, such as "Undo". */
    action?: ReactNode;
}
interface ToastItem extends ToastOptions {
    id: number;
    open: boolean;
}
/** Functions returned by {@link useToast}. */
export interface ToastApi {
    /** Shows a toast and returns its id. */ show: (options: ToastOptions) => number;
    dismiss: (id: number) => void;
}
const ToastContext = createContext<ToastApi | null>(null);

/** Props for {@link ToastProvider}. */
export interface ToastProviderProps {
    /** The app. */
    children?: ReactNode;
    /** Most toasts on screen at once. */
    limit?: number;
    /** Accessible name of the toast area. */
    label?: string;
    /** Accessible names of the severity icons, for the ones that differ from the English names. */
    severityLabels?: Partial<Record<Severity, string>>;
    /** Writes the accessible name of a toast's close button. */
    formatDismiss?: (title: string) => string;
    /** Forces the desktop or phone form. */
    platform?: PlatformSetting;
}

/** Hosts toasts shown with `useToast`. Put one near the root of the app. */
export function ToastProvider({
    children,
    limit = 3,
    label = 'Notifications',
    severityLabels,
    formatDismiss = (title) => `Dismiss: ${title}`,
    platform: platformProp,
}: ToastProviderProps) {
    const platform = usePlatform(platformProp);
    const [items, setItems] = useState<ToastItem[]>([]);
    const next = useRef(0);
    const dismiss = useCallback(
        (id: number) =>
            setItems((all) => all.map((t) => (t.id === id ? { ...t, open: false } : t))),
        [],
    );
    const remove = useCallback(
        (id: number) => setItems((all) => all.filter((t) => t.id !== id)),
        [],
    );
    const show = useCallback((options: ToastOptions) => {
        const id = ++next.current;
        setItems((all) => [...all, { ...options, id, open: true }]);
        return id;
    }, []);
    const api = useMemo(() => ({ show, dismiss }), [show, dismiss]);
    // One element per toast, so that several at once, or the same text again, are all read out.
    const spoken = (urgent: boolean) =>
        items
            .filter((t) => (t.severity === 'error') === urgent)
            .map((t) => <div key={t.id}>{[t.title, t.message].filter(Boolean).join('. ')}</div>);
    return (
        <ToastContext.Provider value={api}>
            {children}
            <Portal live>
                <div className="hv-sr-only" role="status" aria-live="polite" aria-atomic="false">
                    {spoken(false)}
                </div>
                <div className="hv-sr-only" role="alert" aria-atomic="false">
                    {spoken(true)}
                </div>
                {items.length > 0 && (
                    <div
                        className="hv-toasts"
                        role="region"
                        aria-label={label}
                        data-platform={platform}
                    >
                        {items.slice(0, limit).map((t) => (
                            <ToastView
                                key={t.id}
                                toast={t}
                                platform={platform}
                                names={{ ...names, ...severityLabels }}
                                dismissLabel={formatDismiss(t.title)}
                                dismiss={dismiss}
                                remove={remove}
                            />
                        ))}
                    </div>
                )}
            </Portal>
        </ToastContext.Provider>
    );
}

/** One toast: its timer, swipe and animation. */
function ToastView({
    toast,
    platform,
    names: labels,
    dismissLabel,
    dismiss,
    remove,
}: {
    toast: ToastItem;
    platform: Platform;
    names: Record<Severity, string>;
    dismissLabel: string;
    dismiss: (id: number) => void;
    remove: (id: number) => void;
}) {
    const { id, title, message, icon, severity, duration = 7000, onClick, action, open } = toast;
    const ref = useRef<HTMLDivElement>(null);
    const [paused, setPaused] = useState(false);
    const left = useRef(duration);
    const phone = platform === 'phone';
    const mounted = usePresence(
        open,
        ref,
        phone ? 'edgeInTop' : 'panelInEnd',
        phone ? 'fadeOut' : 'panelOutEnd',
    );
    useEffect(() => {
        if (!mounted) remove(id);
    }, [mounted, remove, id]);
    useEffect(() => {
        if (!duration || paused || !open) return;
        const start = Date.now();
        const timer = setTimeout(() => dismiss(id), left.current);
        return () => {
            clearTimeout(timer);
            left.current = Math.max(1000, left.current - (Date.now() - start));
        };
    }, [paused, open, duration, dismiss, id]);
    const shift = (x: number) => {
        if (ref.current) ref.current.style.translate = x ? `${x}px 0` : '';
    };
    const swipe = useSwipe({
        axis: 'x',
        onMove: shift,
        onCancel: () => shift(0),
        onEnd: (by, v) => {
            if (swiped(by, v, ref.current?.offsetWidth ?? 300)) dismiss(id);
            else shift(0);
        },
    });
    if (!mounted) return null;
    const Icon = severity && icons[severity];
    const body = (
        <>
            <strong>{title}</strong>
            {message && <span>{message}</span>}
        </>
    );
    return (
        <div
            {...swipe}
            ref={ref}
            className="hv-toast"
            data-severity={severity}
            data-platform={platform}
            onPointerEnter={() => setPaused(true)}
            onPointerLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) setPaused(false);
            }}
        >
            {(icon ?? (Icon && <Icon label={labels[severity]} />)) && (
                <span className="hv-toast-icon">
                    {icon ?? (Icon && <Icon label={labels[severity]} />)}
                </span>
            )}
            {onClick ? (
                <button
                    type="button"
                    className="hv-toast-text"
                    onClick={() => {
                        dismiss(id);
                        onClick();
                    }}
                >
                    {body}
                </button>
            ) : (
                <div className="hv-toast-text">{body}</div>
            )}
            {action && <span className="hv-toast-action">{action}</span>}
            <button
                type="button"
                className="hv-close"
                aria-label={dismissLabel}
                onClick={() => dismiss(id)}
            >
                <CloseIcon size={14} />
            </button>
        </div>
    );
}

/** Returns functions that show and dismiss toasts. */
export function useToast(): ToastApi {
    const api = useContext(ToastContext);
    if (!api) throw new Error('Helvetile: useToast needs a <ToastProvider> above it.');
    return api;
}

/** Props for {@link Badge}. */
export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
    /** Number to show. Zero hides the badge. */
    count?: number;
    /** Larger numbers show as `max+`. */
    max?: number;
    /** Icon to show in place of a number. */
    icon?: ReactNode;
    /** Text for screen readers, such as "5 unread messages". */
    label?: string;
}

/** A small count or status glyph. */
export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge(props, ref) {
    const { count, max = 99, icon, label, className, ...rest } = useComponentProps('Badge', props);
    if (!icon && !count) return null;
    return (
        <span {...rest} ref={ref} className={cx('hv-badge', className)}>
            <span aria-hidden={label ? true : undefined}>
                {icon ?? (count! > max ? `${max}+` : count)}
            </span>
            {label && <span className="hv-sr-only">{label}</span>}
        </span>
    );
});
