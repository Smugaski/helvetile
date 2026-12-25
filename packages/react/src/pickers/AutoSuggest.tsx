'use client';
import { forwardRef, useEffect, useMemo, useRef, useState } from 'react';
import { TextField, type TextFieldProps } from '../inputs/TextField.js';
import {
    cx,
    useControlled,
    useDomId,
    useEvent,
    useIsoLayoutEffect,
    useMergedRef,
} from '../internal/util.js';
import { Popup } from '../overlays/base.js';
import { useComponentProps, usePlatform } from '../theme/context.js';
import { Listbox, moveActive, type SelectOption } from './listbox.js';

/** Props for {@link AutoSuggest}. */
export interface AutoSuggestProps extends Omit<TextFieldProps, 'onSelect' | 'endSlot'> {
    /** Returns suggestions for the text, now or later. Late answers to old text are ignored. */
    getSuggestions: (
        query: string,
    ) => (string | SelectOption)[] | Promise<(string | SelectOption)[]>;
    /** Called when a suggestion is chosen. */
    onSelect?: (option: SelectOption) => void;
    /** Allows text that is not a suggestion. When false, other text is undone on blur. */
    freeText?: boolean;
    /** Milliseconds to wait after typing before asking for suggestions. */
    debounce?: number;
    /** Characters needed before suggestions appear. */
    minLength?: number;
    /** Accessible name of the suggestions. Defaults to the label. */
    listLabel?: string;
    /** Writes the number of results for screen readers. */
    formatCount?: (count: number) => string;
}

/**
 * A text field that suggests as you type. Suggestions float on desktop and push the page down
 * on phones, where a floating list would sit under the on-screen keyboard.
 */
export const AutoSuggest = forwardRef<HTMLInputElement, AutoSuggestProps>(
    function AutoSuggest(props, ref) {
        const {
            getSuggestions,
            onSelect,
            freeText = true,
            debounce = 0,
            minLength = 1,
            listLabel,
            formatCount = (n: number) => `${n} ${n === 1 ? 'suggestion' : 'suggestions'}`,
            value: valueProp,
            defaultValue = '',
            onChange,
            onKeyDown,
            onBlur,
            platform: platformProp,
            className,
            ...rest
        } = useComponentProps('AutoSuggest', props);
        const platform = usePlatform(platformProp);
        const phone = platform === 'phone';
        const own = useRef<HTMLInputElement>(null);
        const merged = useMergedRef(own, ref);
        const listId = useDomId();
        const [value, setValue] = useControlled(valueProp, defaultValue, onChange);
        const [options, setOptions] = useState<SelectOption[]>([]);
        const [open, setOpen] = useState(false);
        const [active, setActive] = useState(-1);
        // Only typing asks for suggestions; choosing one or resetting the form does not.
        const [query, setQuery] = useState<string | null>(null);
        const accepted = useRef(value);
        // Text that did not come from typing, such as loaded data, counts as accepted.
        const typing = useRef(false);
        useIsoLayoutEffect(() => {
            if (!typing.current) accepted.current = value;
            typing.current = false;
        }, [value]);
        const load = useEvent(getSuggestions);

        useEffect(() => {
            if (query === null) return;
            if (query.length < minLength) {
                setOptions([]);
                setOpen(false);
                return;
            }
            let current = true;
            const run = async () => {
                const found = await Promise.resolve(load(query)).catch(() => []);
                if (!current) return;
                setOptions(
                    (found ?? []).map((o) => (typeof o === 'string' ? { value: o, label: o } : o)),
                );
                setActive(-1);
                setOpen((found ?? []).length > 0);
            };
            const timer = setTimeout(() => void run(), debounce);
            return () => {
                current = false;
                clearTimeout(timer);
            };
        }, [query, debounce, minLength, load]);

        const close = () => {
            setOpen(false);
            setQuery(null);
        };
        const choose = (index: number) => {
            const option = options[index]!;
            accepted.current = option.label;
            setValue(option.label);
            close();
            onSelect?.(option);
        };
        const list = (
            <Listbox
                id={listId}
                label={listLabel ?? (typeof rest.label === 'string' ? rest.label : 'Suggestions')}
                options={options}
                active={active}
                selected={[]}
                onActive={setActive}
                onChoose={choose}
            />
        );
        // The popup lines up with the whole field, including its buttons.
        const box = useMemo(
            () => ({
                get current() {
                    return own.current?.closest<HTMLElement>('.hv-input-box') ?? null;
                },
            }),
            [],
        );
        return (
            <div className={cx('hv-suggest', className)} style={rest.style}>
                <TextField
                    autoComplete="off"
                    {...rest}
                    style={undefined}
                    platform={platformProp}
                    ref={merged}
                    role="combobox"
                    aria-autocomplete="list"
                    aria-expanded={open}
                    aria-controls={open ? listId : undefined}
                    aria-activedescendant={open && active >= 0 ? `${listId}-${active}` : undefined}
                    value={value}
                    defaultValue={defaultValue}
                    onChange={(next, e) => {
                        typing.current = !!e;
                        setValue(next);
                        if (e) setQuery(next);
                        else close();
                    }}
                    onKeyDown={(e) => {
                        onKeyDown?.(e);
                        if (e.defaultPrevented || e.nativeEvent.isComposing) return;
                        if (e.key === 'ArrowDown' && !open) {
                            e.preventDefault();
                            setQuery(value);
                        } else if (open && e.key === 'Enter' && active >= 0) {
                            e.preventDefault();
                            choose(active);
                        } else if (open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
                            e.preventDefault();
                            setActive(moveActive(e.key, options, active) ?? active);
                        }
                    }}
                    onBlur={(e) => {
                        onBlur?.(e);
                        close();
                        typing.current = false;
                        if (freeText || value === accepted.current) return;
                        // Clearing the field on purpose is fine; half-typed text goes back.
                        if (value === '') accepted.current = '';
                        else setValue(accepted.current);
                    }}
                />
                {phone && open && <div className="hv-suggest-inline">{list}</div>}
                <Popup
                    open={open && !phone}
                    onDismiss={close}
                    anchorRef={box}
                    placement="bottom-start"
                    matchWidth
                    gap={2}
                    focus={false}
                    platform={platform}
                    className="hv-select-popup"
                >
                    {list}
                </Popup>
                <span className="hv-sr-only" role="status">
                    {open ? formatCount(options.length) : ''}
                </span>
            </div>
        );
    },
);
