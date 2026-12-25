'use client';
import { forwardRef, useRef, useState, type InputHTMLAttributes } from 'react';
import { useFormReset, useMergedRef } from '../internal/util.js';
import { useComponentProps } from '../theme/context.js';
import { Field, type FieldLayoutProps } from './Field.js';

/** Props for {@link FileUpload}. */
export interface FileUploadProps
    extends
        Omit<
            InputHTMLAttributes<HTMLInputElement>,
            'type' | 'value' | 'onChange' | 'className' | 'style'
        >,
        FieldLayoutProps {
    /** Called with the chosen files. */
    onChange?: (files: File[]) => void;
    /** Text on the button. */
    browseLabel?: string;
    /** Text shown before anything is chosen. */
    emptyLabel?: string;
}

/** Picks files with the system dialog or by dropping them on the box. `ref` points at the input. */
export const FileUpload = forwardRef<HTMLInputElement, FileUploadProps>(
    function FileUpload(props, ref) {
        const {
            label,
            description,
            error,
            required,
            platform,
            className,
            style,
            id,
            onChange,
            browseLabel = 'Browse…',
            emptyLabel = 'No file chosen',
            ...input
        } = useComponentProps('FileUpload', props);
        const own = useRef<HTMLInputElement>(null);
        const merged = useMergedRef(own, ref);
        const [files, setFiles] = useState<File[]>([]);
        const [over, setOver] = useState(false);
        useFormReset(own, () => setFiles([]));
        const update = (list: FileList | null) => {
            const next = [...(list ?? [])];
            setFiles(next);
            onChange?.(next);
        };
        return (
            <Field
                {...{ label, description, error, required, platform, className, style }}
                controlId={id}
            >
                {(control) => (
                    <span
                        className="hv-file"
                        data-over={over ? '' : undefined}
                        data-disabled={input.disabled ? '' : undefined}
                        onDragOver={(e) => {
                            if (input.disabled) return;
                            e.preventDefault();
                            setOver(true);
                        }}
                        onDragLeave={() => setOver(false)}
                        onDrop={(e) => {
                            e.preventDefault();
                            setOver(false);
                            if (input.disabled || !own.current) return;
                            const dropped = new DataTransfer();
                            const all = [...e.dataTransfer.files];
                            for (const file of input.multiple ? all : all.slice(0, 1))
                                dropped.items.add(file);
                            own.current.files = dropped.files;
                            update(own.current.files);
                        }}
                    >
                        {/* The native input covers the box, so clicks, keys and screen readers reach it directly. */}
                        <input
                            aria-invalid={control.invalid}
                            aria-describedby={control.describedBy}
                            {...input}
                            ref={merged}
                            id={control.id}
                            type="file"
                            required={required}
                            className="hv-file-input"
                            onChange={(e) => update(e.target.files)}
                        />
                        <span className="hv-file-name" aria-hidden="true">
                            {files.map((file) => file.name).join(', ') || emptyLabel}
                        </span>
                        <span className="hv-file-button" aria-hidden="true">
                            {browseLabel}
                        </span>
                    </span>
                )}
            </Field>
        );
    },
);
