'use client';
import {
    forwardRef,
    useEffect,
    useRef,
    useState,
    type HTMLAttributes,
    type KeyboardEvent,
} from 'react';
import { CheckIcon, ChevronDownIcon, CloseIcon } from '../icons/index.js';
import { IconButton } from '../buttons/Button.js';
import { Field, type FieldLayoutProps } from '../inputs/Field.js';
import { useControlled, useEvent, useFormReset, useMergedRef } from '../internal/util.js';
import { Modal, Popup } from '../overlays/base.js';
import { useComponentProps, usePlatform } from '../theme/context.js';
import { Listbox, moveActive, nextEnabled, type SelectOption } from './listbox.js';

type NativeButton = Omit<
    HTMLAttributes<HTMLButtonElement>,
    'defaultValue' | 'onChange' | 'className' | 'style' | 'children' | 'id' | 'aria-label'
>;

interface SelectBase extends NativeButton, FieldLayoutProps {
    /** The choices. */
    options: SelectOption[];
    /** Text shown while nothing is chosen. */
    placeholder?: string;
    /** Form field name. */
    name?: string;
    /** Turns it off. */
    disabled?: boolean;
    /** Id for the control. */
    id?: string;
    /** Accessible name, when there is no visible label. */
    'aria-label'?: string;
    /** Phones expand in place up to this many options, and use a full-screen list above it. */
    expandLimit?: number;
    /** Accessible names of the full-screen list's buttons. */
    doneLabel?: string;
    cancelLabel?: string;
}

/** Props for a {@link Select} with one value. */
export interface SingleSelectProps extends SelectBase {
    /** Allows several values. Then `value` and `onChange` use arrays. */
    multiple?: false;
    /** Chosen value, when you control it. Null means none. */
    value?: string | null;
    /** Value chosen at the start. */
    defaultValue?: string | null;
    /** Called with the new value. */
    onChange?: (value: string) => void;
}

/** Props for a {@link Select} with several values. */
export interface MultiSelectProps extends SelectBase {
    multiple: true;
    value?: string[];
    defaultValue?: string[];
    onChange?: (value: string[]) => void;
}

/** Props for {@link Select}. */
export type SelectProps = SingleSelectProps | MultiSelectProps;

/** Reads either value shape as a list. */
const toList = (value: string | string[] | null | undefined): string[] => {
    if (value === null || value === undefined) return [];
    return Array.isArray(value) ? value : [value];
};

/**
 * Picks from a list. On desktop it drops down. On phones a short list expands in place and a
 * long one fills the screen, as Windows Phone's ListPicker did. `ref` points at the button.
 */
export const Select = forwardRef<HTMLButtonElement, SelectProps>(function Select(props, ref) {
    const {
        options,
        multiple,
        value: valueProp,
        defaultValue,
        onChange,
        placeholder = 'Choose an item',
        name,
        disabled,
        required,
        label,
        description,
        error,
        id,
        'aria-label': ariaLabel,
        expandLimit = 5,
        doneLabel = 'Done',
        cancelLabel = 'Cancel',
        platform: platformProp,
        className,
        style,
        ...rest
    } = useComponentProps('Select', props);
    const platform = usePlatform(platformProp);
    const own = useRef<HTMLButtonElement>(null);
    const merged = useMergedRef(own, ref);
    const [selected, setSelected] = useControlled<string[]>(
        valueProp === undefined ? undefined : toList(valueProp),
        toList(defaultValue),
        (next) => (onChange as (v: string | string[]) => void)?.(multiple ? next : next[0]!),
    );
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState(-1);
    // Choices made in the full-screen list before "Done".
    const [pending, setPending] = useState<string[] | null>(null);
    const typed = useRef({ text: '', at: 0 });
    useFormReset(own, () => setSelected(toList(defaultValue)));

    const phone = platform === 'phone';
    const fullScreen = phone && options.length > expandLimit;
    const shown = pending ?? selected;
    const text = options
        .filter((o) => selected.includes(o.value))
        .map((o) => o.label)
        .join(', ');

    const show = () => {
        const at = options.findIndex((o) => o.value === selected[0]);
        setActive(at >= 0 ? at : nextEnabled(options, 0, 1));
        setPending(fullScreen && multiple ? selected : null);
        setOpen(true);
    };
    const hide = () => {
        setOpen(false);
        setPending(null);
    };
    const choose = (index: number) => {
        const { value } = options[index]!;
        if (!multiple) {
            if (value !== selected[0]) setSelected([value]);
            hide();
            return;
        }
        const next = shown.includes(value) ? shown.filter((v) => v !== value) : [...shown, value];
        // Keep the order of the options, whatever order they were picked in.
        const ordered = options.map((o) => o.value).filter((v) => next.includes(v));
        setActive(index);
        if (pending) setPending(ordered);
        else setSelected(ordered);
    };
    // Choices made on the phone page stay when the window grows and the page goes away.
    const keep = useEvent(() => {
        if (pending) setSelected(pending);
        setPending(null);
    });
    useEffect(() => {
        if (!fullScreen) keep();
    }, [fullScreen, keep]);
    const done = () => {
        if (pending) setSelected(pending);
        hide();
    };

    /** Jumps to the option that starts with what is being typed. */
    const typeTo = (key: string) => {
        const now = Date.now();
        const previous = now - typed.current.at > 700 ? '' : typed.current.text;
        typed.current = { text: previous + key.toLowerCase(), at: now };
        const query = typed.current.text;
        const start = query.length > 1 ? active : active + 1;
        const order = options.map((_, i) => (Math.max(start, 0) + i) % options.length);
        const found = order.find(
            (i) => !options[i]!.disabled && options[i]!.label.toLowerCase().startsWith(query),
        );
        if (found === undefined) return;
        setActive(found);
        if (!open && !multiple) setSelected([options[found]!.value]);
    };

    const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
        if (disabled || e.ctrlKey || e.metaKey) return;
        const typing = e.key.length === 1 && (e.key !== ' ' || typed.current.text !== '');
        const recent = Date.now() - typed.current.at < 700;
        if (typing && !e.altKey && (e.key !== ' ' || recent)) {
            e.preventDefault();
            typeTo(e.key);
            return;
        }
        if (!open) {
            if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
                e.preventDefault();
                show();
            }
            return;
        }
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            if (active >= 0) choose(active);
        } else if (e.key === 'Tab' && !fullScreen) {
            hide();
        } else {
            const next = moveActive(e.key, options, active);
            if (next === null) return;
            e.preventDefault();
            setActive(next);
        }
    };

    return (
        <Field
            {...{ label, description, error, required, className, style, platform }}
            controlId={id}
        >
            {(control) => {
                const listId = `${control.id}-list`;
                const list = {
                    id: listId,
                    options,
                    active,
                    selected: shown,
                    multiple,
                    label: ariaLabel,
                    labelledBy: control.labelId,
                    onActive: setActive,
                    onChoose: choose,
                };
                const inPlace = phone && !fullScreen && open;
                return (
                    <>
                        <button
                            {...rest}
                            ref={merged}
                            id={control.id}
                            type="button"
                            role="combobox"
                            aria-haspopup={fullScreen ? 'dialog' : 'listbox'}
                            aria-expanded={open}
                            aria-controls={open ? listId : undefined}
                            aria-activedescendant={
                                open && !fullScreen && active >= 0
                                    ? `${listId}-${active}`
                                    : undefined
                            }
                            aria-label={ariaLabel}
                            aria-describedby={control.describedBy}
                            aria-invalid={control.invalid}
                            aria-required={required || undefined}
                            disabled={disabled}
                            className="hv-select"
                            data-open={open ? '' : undefined}
                            data-replaced={inPlace ? '' : undefined}
                            onClick={(e) => {
                                rest.onClick?.(e);
                                if (e.defaultPrevented) return;
                                if (open) hide();
                                else show();
                            }}
                            onKeyDown={(e) => {
                                rest.onKeyDown?.(e);
                                if (!e.defaultPrevented) onKeyDown(e);
                            }}
                            onBlur={(e) => {
                                rest.onBlur?.(e);
                                if (inPlace) hide();
                            }}
                        >
                            <span
                                className="hv-select-text"
                                data-placeholder={text ? undefined : ''}
                            >
                                {text || placeholder}
                            </span>
                            <ChevronDownIcon size={12} className="hv-select-arrow" />
                        </button>
                        {name &&
                            selected.map((v) => (
                                <input
                                    key={v}
                                    type="hidden"
                                    name={name}
                                    value={v}
                                    disabled={disabled}
                                />
                            ))}
                        {inPlace && <Listbox {...list} className="hv-listbox-inline" />}
                        <Popup
                            open={open && !phone}
                            onDismiss={hide}
                            anchorRef={own}
                            placement="bottom-start"
                            matchWidth
                            gap={0}
                            platform={platform}
                            focus={false}
                            className="hv-select-popup"
                        >
                            <Listbox {...list} />
                        </Popup>
                        <Modal
                            open={open && fullScreen}
                            onDismiss={hide}
                            platform={platform}
                            enter="turnstileForwardIn"
                            exit="turnstileBackwardOut"
                            aria-label={ariaLabel}
                            aria-labelledby={ariaLabel ? undefined : control.labelId}
                            className="hv-picker-page"
                        >
                            <div className="hv-picker-title" aria-hidden="true">
                                {label ?? ariaLabel ?? placeholder}
                            </div>
                            <Listbox
                                {...list}
                                focusable
                                onKeyDown={onKeyDown}
                                className="hv-listbox-page"
                            />
                            <div className="hv-picker-bar">
                                {multiple && (
                                    <IconButton label={doneLabel} platform="phone" onClick={done}>
                                        <CheckIcon />
                                    </IconButton>
                                )}
                                <IconButton label={cancelLabel} platform="phone" onClick={hide}>
                                    <CloseIcon />
                                </IconButton>
                            </div>
                        </Modal>
                    </>
                );
            }}
        </Field>
    );
});
