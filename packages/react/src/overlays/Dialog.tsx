'use client';
import {
    createContext,
    forwardRef,
    useCallback,
    useContext,
    useRef,
    useState,
    type HTMLAttributes,
    type ReactNode,
} from 'react';
import { Button } from '../buttons/Button.js';
import { BackButton } from '../buttons/BackButton.js';
import { cx, useControlled, useDomId, type BaseProps } from '../internal/util.js';
import { useComponentProps, usePlatform } from '../theme/context.js';
import { Modal } from './base.js';

/** Props for {@link Dialog}. */
export interface DialogProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'>, BaseProps {
    /** Whether the dialog is open, when you control it. */
    open?: boolean;
    /** Whether it starts open. */
    defaultOpen?: boolean;
    /** Called when it asks to open or close. */
    onOpenChange?: (open: boolean) => void;
    /** Heading, and the dialog's accessible name. */
    title: ReactNode;
    /** Buttons. They sit at the end on desktop and share the width on phones. */
    actions?: ReactNode;
    /** Also closes on a press outside. Escape always closes unless `persistent`. */
    lightDismiss?: boolean;
    /** Ignores Escape, for a choice that has to be made. Provide actions that close it. */
    persistent?: boolean;
}

/** A modal question or task: a full-width band on desktop, and a panel that drops from the top on phones. */
export const Dialog = forwardRef<HTMLDivElement, DialogProps>(function Dialog(props, ref) {
    const {
        open: openProp,
        defaultOpen = false,
        onOpenChange,
        title,
        actions,
        lightDismiss = false,
        persistent = false,
        platform: platformProp,
        className,
        children,
        ...rest
    } = useComponentProps('Dialog', props);
    const platform = usePlatform(platformProp);
    const [open, setOpen] = useControlled(openProp, defaultOpen, onOpenChange);
    const id = useDomId();
    const phone = platform === 'phone';
    return (
        <Modal
            aria-labelledby={`${id}-title`}
            aria-describedby={children ? `${id}-body` : undefined}
            {...rest}
            open={open}
            onDismiss={() => {
                if (!persistent) setOpen(false);
            }}
            light={lightDismiss && !persistent}
            enter={phone ? 'swivelIn' : 'showPopup'}
            exit={phone ? 'swivelOut' : 'hidePopup'}
            platform={platform}
            panelRef={ref}
            scrimClass="hv-dialog-scrim"
            className={cx('hv-dialog', className)}
        >
            <div className="hv-dialog-inner">
                <h2 id={`${id}-title`} className="hv-dialog-title">
                    {title}
                </h2>
                {children && (
                    <div id={`${id}-body`} className="hv-dialog-body">
                        {children}
                    </div>
                )}
                {actions && <div className="hv-dialog-actions">{actions}</div>}
            </div>
        </Modal>
    );
});

/** What a message box says and offers. */
export interface MessageOptions {
    /** Heading. */
    title: string;
    /** Explanation under the heading. */
    message?: ReactNode;
    /** Buttons, in order. The first is the default action. Defaults to a single "OK". */
    actions?: { id: string; label: string; danger?: boolean }[];
    /** Id returned when the message is dismissed with Escape. Defaults to `cancel`. */
    cancelId?: string;
}

/** The first action is the default; destructive ones are always red. */
function actionVariant(action: { danger?: boolean }, index: number) {
    if (action.danger) return 'danger';
    return index === 0 ? 'primary' : 'standard';
}

type ShowMessage = (options: MessageOptions) => Promise<string>;
const MessageContext = createContext<ShowMessage | null>(null);

/** Hosts messages shown with `useMessage`. Put one near the root of the app. */
export function MessageProvider({ children }: { children?: ReactNode }) {
    const [queue, setQueue] = useState<
        (MessageOptions & { resolve: (id: string) => void; key: number })[]
    >([]);
    const [open, setOpen] = useState(true);
    const count = useRef(0);
    const show = useCallback<ShowMessage>(
        (options) =>
            new Promise((resolve) => {
                setQueue((q) => [...q, { ...options, resolve, key: ++count.current }]);
            }),
        [],
    );
    const current = queue[0];
    const finish = (id: string) => {
        current?.resolve(id);
        setQueue((q) => q.slice(1));
        setOpen(true);
    };
    const {
        title,
        message,
        actions = [{ id: 'ok', label: 'OK' }],
        cancelId = 'cancel',
    } = current ?? { title: '' };
    return (
        <MessageContext.Provider value={show}>
            {children}
            {current && (
                <Dialog
                    key={current.key}
                    role="alertdialog"
                    open={open}
                    onOpenChange={() => finish(cancelId)}
                    title={title}
                    actions={actions.map((a, i) => (
                        <Button
                            key={a.id}
                            variant={actionVariant(a, i)}
                            data-autofocus={i === 0 && !a.danger ? '' : undefined}
                            onClick={() => finish(a.id)}
                        >
                            {a.label}
                        </Button>
                    ))}
                >
                    {message}
                </Dialog>
            )}
        </MessageContext.Provider>
    );
}

/** Returns a function that shows a message box and resolves with the id of the chosen action. */
export function useMessage(): ShowMessage {
    const show = useContext(MessageContext);
    if (!show) throw new Error('Helvetile: useMessage needs a <MessageProvider> above it.');
    return show;
}

/** Props for {@link SettingsFlyout}. */
export interface SettingsFlyoutProps extends Omit<
    DialogProps,
    'actions' | 'persistent' | 'lightDismiss'
> {
    /** 346px or 646px wide on desktop. */
    width?: 'narrow' | 'wide';
    /** Accessible name of the back button. */
    backLabel?: string;
}

/** A panel from the edge of the screen for settings and side tasks. On phones it is a full page. */
export const SettingsFlyout = forwardRef<HTMLDivElement, SettingsFlyoutProps>(
    function SettingsFlyout(props, ref) {
        const {
            open: openProp,
            defaultOpen = false,
            onOpenChange,
            title,
            width = 'narrow',
            backLabel = 'Back',
            platform: platformProp,
            className,
            children,
            ...rest
        } = useComponentProps('SettingsFlyout', props);
        const platform = usePlatform(platformProp);
        const [open, setOpen] = useControlled(openProp, defaultOpen, onOpenChange);
        const id = useDomId();
        const phone = platform === 'phone';
        return (
            <Modal
                aria-labelledby={id}
                {...rest}
                open={open}
                onDismiss={() => setOpen(false)}
                enter={phone ? 'turnstileForwardIn' : 'panelInEnd'}
                exit={phone ? 'turnstileBackwardOut' : 'panelOutEnd'}
                platform={platform}
                panelRef={ref}
                scrimClass="hv-panel-scrim"
                className={cx('hv-settings', className)}
                data-width={width}
            >
                <header className="hv-settings-header">
                    <BackButton label={backLabel} size="small" onClick={() => setOpen(false)} />
                    <h2 id={id} className="hv-settings-title">
                        {title}
                    </h2>
                </header>
                <div className="hv-settings-body">{children}</div>
            </Modal>
        );
    },
);

/** Props for {@link CharmsBar}. */
export interface CharmsBarProps
    extends Omit<HTMLAttributes<HTMLDivElement>, 'onSelect'>, BaseProps {
    /** Whether the bar is open. */
    open: boolean;
    /** Called when it asks to close. */
    onOpenChange: (open: boolean) => void;
    /** The charms, top to bottom. */
    items: { id: string; label: string; icon: ReactNode; disabled?: boolean }[];
    /** Called with the id of the charm that was chosen. */
    onSelect: (id: string) => void;
    /** Accessible name. */
    label?: string;
}

/** Windows 8's charms: a strip of app-wide commands at the screen edge, or a bottom sheet on phones. */
export const CharmsBar = forwardRef<HTMLDivElement, CharmsBarProps>(function CharmsBar(props, ref) {
    const {
        open,
        onOpenChange,
        items,
        onSelect,
        label = 'Charms',
        platform: platformProp,
        className,
        ...rest
    } = useComponentProps('CharmsBar', props);
    const platform = usePlatform(platformProp);
    const phone = platform === 'phone';
    return (
        <Modal
            aria-label={label}
            {...rest}
            open={open}
            onDismiss={() => onOpenChange(false)}
            enter={phone ? 'edgeInBottom' : 'panelInEnd'}
            exit={phone ? 'edgeOutBottom' : 'panelOutEnd'}
            platform={platform}
            panelRef={ref}
            scrimClass="hv-panel-scrim"
            className={cx('hv-charms', className)}
        >
            {items.map((item) => (
                <button
                    key={item.id}
                    type="button"
                    className="hv-charm"
                    disabled={item.disabled}
                    onClick={() => {
                        onOpenChange(false);
                        onSelect(item.id);
                    }}
                >
                    <span className="hv-charm-icon">{item.icon}</span>
                    <span>{item.label}</span>
                </button>
            ))}
        </Modal>
    );
});
