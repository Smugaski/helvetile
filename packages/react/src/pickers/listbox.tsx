'use client';
import { useRef, type KeyboardEvent, type ReactNode, type Ref } from 'react';
import { CheckIcon } from '../icons/index.js';
import { cx, useIsoLayoutEffect, useMergedRef } from '../internal/util.js';

/** One option in a `Select`. */
export interface SelectOption {
    /** Value reported and submitted. */
    value: string;
    /** Text shown, and matched while typing. */
    label: string;
    /** Second line under the label. */
    description?: string;
    /** Icon before the label. */
    icon?: ReactNode;
    disabled?: boolean;
}

/** Props for {@link Listbox}. */
export interface ListboxProps {
    id: string;
    options: SelectOption[];
    active: number;
    selected: string[];
    multiple?: boolean;
    labelledBy?: string;
    label?: string;
    className?: string;
    /** Takes focus itself, instead of being driven from a combobox. */
    focusable?: boolean;
    listRef?: Ref<HTMLUListElement>;
    onActive: (index: number) => void;
    onChoose: (index: number) => void;
    onKeyDown?: (e: KeyboardEvent<HTMLElement>) => void;
}

/** A listbox that marks its active option with `aria-activedescendant`. */
export function Listbox(props: ListboxProps) {
    const { id, options, active, selected, multiple, focusable, onActive, onChoose } = props;
    const own = useRef<HTMLUListElement>(null);
    const ref = useMergedRef(own, props.listRef as never);
    useIsoLayoutEffect(() => {
        own.current?.children[active]?.scrollIntoView({ block: 'nearest' });
    }, [active]);
    return (
        <ul
            ref={ref}
            id={id}
            role="listbox"
            aria-label={props.label}
            aria-labelledby={props.label ? undefined : props.labelledBy}
            aria-multiselectable={multiple || undefined}
            aria-activedescendant={focusable && active >= 0 ? `${id}-${active}` : undefined}
            tabIndex={focusable ? 0 : undefined}
            data-autofocus={focusable ? '' : undefined}
            className={cx('hv-listbox', props.className)}
            onKeyDown={props.onKeyDown}
        >
            {options.map((option, index) => {
                const chosen = selected.includes(option.value);
                return (
                    <li
                        key={option.value}
                        id={`${id}-${index}`}
                        role="option"
                        aria-selected={chosen}
                        aria-disabled={option.disabled || undefined}
                        data-active={index === active ? '' : undefined}
                        className="hv-option"
                        // Keeps focus on the combobox, or on the list.
                        onPointerDown={(e) => {
                            if (e.pointerType === 'mouse') e.preventDefault();
                        }}
                        onPointerMove={(e) => {
                            if (e.pointerType === 'mouse' && index !== active && !option.disabled)
                                onActive(index);
                        }}
                        onClick={() => {
                            if (!option.disabled) onChoose(index);
                        }}
                    >
                        {multiple && (
                            <span className="hv-option-check">
                                {chosen && <CheckIcon size={14} />}
                            </span>
                        )}
                        {option.icon}
                        <span className="hv-option-text">
                            {option.label}
                            {option.description && <small>{option.description}</small>}
                        </span>
                    </li>
                );
            })}
        </ul>
    );
}

/**
 * Finds the next option that can be chosen.
 *
 * @param options - All options.
 * @param from - Index to start at. It is considered too.
 * @param step - 1 to look forwards, -1 to look backwards.
 * @returns Its index, or -1 when there is none.
 */
export function nextEnabled(options: SelectOption[], from: number, step: 1 | -1): number {
    for (let i = from; i >= 0 && i < options.length; i += step) if (!options[i]!.disabled) return i;
    return -1;
}

/**
 * Moves the active option for a key press.
 *
 * @param key - `KeyboardEvent.key`.
 * @param options - All options.
 * @param active - Active index, or -1.
 * @returns The new index, or null when the key does not move.
 */
export function moveActive(key: string, options: SelectOption[], active: number): number | null {
    const last = options.length - 1;
    let target: number;
    switch (key) {
        case 'ArrowDown':
            target = nextEnabled(options, active + 1, 1);
            break;
        case 'ArrowUp':
            target = nextEnabled(options, active < 0 ? last : active - 1, -1);
            break;
        case 'Home':
            target = nextEnabled(options, 0, 1);
            break;
        case 'End':
            target = nextEnabled(options, last, -1);
            break;
        case 'PageDown':
            target = nextEnabled(options, Math.min(last, active + 10), -1);
            break;
        case 'PageUp':
            target = nextEnabled(options, Math.max(0, active - 10), 1);
            break;
        default:
            return null;
    }
    return target < 0 ? active : target;
}
