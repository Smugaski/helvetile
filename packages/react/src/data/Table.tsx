'use client';
import {
    forwardRef,
    useMemo,
    useState,
    type CSSProperties,
    type HTMLAttributes,
    type ReactNode,
    type Ref,
} from 'react';
import { ArrowDownIcon, ArrowUpIcon } from '../icons/index.js';
import { Checkbox } from '../inputs/Choice.js';
import { clamp, cx, on, useControlled, useDomId, type BaseProps } from '../internal/util.js';
import { Pagination } from '../navigation/Wayfinding.js';
import { Select } from '../pickers/Select.js';
import { useComponentProps, usePlatform } from '../theme/context.js';

/** One column of a {@link Table}. */
export interface TableColumn<T> {
    /** Unique key. Also the field the cell shows, unless `render` is given. */
    key: string;
    /** Column heading. */
    header: string;
    /** Draws the cell. */
    render?: (row: T) => ReactNode;
    /** Lets people sort by this column. */
    sortable?: boolean;
    /** Value to sort by. Defaults to the field named by `key`. */
    sortValue?: (row: T) => string | number | Date | null | undefined;
    /** Use `end` for numbers. */
    align?: 'start' | 'center' | 'end';
    /** Any CSS width. */
    width?: CSSProperties['width'];
}

/** Which column a {@link Table} is sorted by. */
export interface TableSort {
    key: string;
    direction: 'ascending' | 'descending';
}

/** Props for {@link Table}. */
export interface TableProps<T> extends Omit<HTMLAttributes<HTMLDivElement>, 'children'>, BaseProps {
    /** The columns, in order. The first one names the row for screen readers. */
    columns: TableColumn<T>[];
    /** The data. */
    rows: T[];
    /** Unique id of a row. */
    getId: (row: T) => string;
    /** Title of the table. */
    caption: string;
    /** Hides the title, but still speaks it. */
    hideCaption?: boolean;
    /** Current sort, when you control it. `null` keeps the given order. */
    sort?: TableSort | null;
    /** Sort at the start. */
    defaultSort?: TableSort | null;
    /** Called with the new sort. */
    onSortChange?: (sort: TableSort | null) => void;
    /** Set this when the server sorts, so the rows are shown as given. */
    manualSort?: boolean;
    /** Adds a checkbox to every row. */
    selectable?: boolean;
    /** Ids of the selected rows, when you control them. */
    selected?: string[];
    /** Ids selected at the start. */
    defaultSelected?: string[];
    /** Called with the ids of the selected rows. */
    onSelectedChange?: (ids: string[]) => void;
    /** Rows on each page. Leave it out to show every row. */
    pageSize?: number;
    /** Keeps the headings in view while the table scrolls. Give the table a height. */
    stickyHeader?: boolean;
    /** Shown when there are no rows. */
    empty?: ReactNode;
    /** Accessible name of the checkbox that selects every row. */
    selectAllLabel?: string;
    /** Accessible name of a row's checkbox. */
    formatSelect?: (name: string) => string;
    /** Label of the sort picker on phones. */
    sortLabel?: string;
    /** First choice of the sort picker on phones. */
    unsortedLabel?: string;
    /** Points at the outer element. */
    ref?: Ref<HTMLDivElement>;
}

/** Reads the field a column stands for. */
function field(row: unknown, key: string): unknown {
    return (row as Record<string, unknown> | null)?.[key];
}

/** Compares two sort values. Numbers inside text sort as numbers. */
function compare(a: unknown, b: unknown): number {
    if (typeof a === 'string' || typeof b === 'string')
        return String(a).localeCompare(String(b), undefined, { numeric: true });
    return Number(a) - Number(b);
}

/** Sorts a copy of the rows. Empty values come last in both directions. */
function sortRows<T>(rows: T[], column: TableColumn<T> | undefined, sort: TableSort | null): T[] {
    if (!column || !sort) return rows;
    const value = column.sortValue ?? ((row: T) => field(row, column.key));
    const sign = sort.direction === 'ascending' ? 1 : -1;
    return [...rows].sort((x, y) => {
        const a = value(x);
        const b = value(y);
        const missing = Number(a == null || a === '') - Number(b == null || b === '');
        if (missing) return missing;
        return a == null ? 0 : compare(a, b) * sign;
    });
}

/** Pressing a heading goes from ascending to descending, then back to the given order. */
function nextSort(sort: TableSort | null, key: string): TableSort | null {
    if (sort?.key !== key) return { key, direction: 'ascending' };
    return sort.direction === 'ascending' ? { key, direction: 'descending' } : null;
}

/**
 * Rows of data with sorting, selection and pages. On phones each row becomes a stacked record,
 * with its headings beside the values and a picker for the sort.
 */
export const Table = forwardRef(function Table(
    props: TableProps<unknown>,
    ref: Ref<HTMLDivElement>,
) {
    const {
        columns,
        rows,
        getId,
        caption,
        hideCaption = false,
        sort: sortProp,
        defaultSort = null,
        onSortChange,
        manualSort = false,
        selectable = false,
        selected: selectedProp,
        defaultSelected = [],
        onSelectedChange,
        pageSize,
        stickyHeader = false,
        empty = 'Nothing to show',
        selectAllLabel = 'Select all rows',
        formatSelect = (name: string) => `Select ${name}`,
        sortLabel = 'Sort by',
        unsortedLabel = 'Default order',
        platform: platformProp,
        className,
        ...rest
    } = useComponentProps('Table', props);
    const platform = usePlatform(platformProp);
    const id = useDomId();
    const [sort, setSort] = useControlled<TableSort | null>(sortProp, defaultSort, onSortChange);
    const [selected, setSelected] = useControlled(selectedProp, defaultSelected, onSelectedChange);
    const [wantedPage, setPage] = useState(1);

    const sorted = useMemo(() => {
        const column = columns.find((c) => c.key === sort?.key);
        return manualSort ? rows : sortRows(rows, column, sort);
    }, [columns, rows, sort, manualSort]);
    const pages = pageSize ? Math.max(1, Math.ceil(rows.length / pageSize)) : 1;
    const page = clamp(wantedPage, 1, pages);
    const shown = pageSize ? sorted.slice((page - 1) * pageSize, page * pageSize) : sorted;

    const chosen = new Set(selected);
    const ids = rows.map(getId);
    const count = ids.filter((key) => chosen.has(key)).length;
    const toggle = (key: string) =>
        setSelected(chosen.has(key) ? selected.filter((s) => s !== key) : [...selected, key]);
    const changeSort = (next: TableSort | null) => {
        setSort(next);
        setPage(1);
    };

    const cell = (column: TableColumn<unknown>, row: unknown) =>
        column.render ? column.render(row) : (field(row, column.key) as ReactNode);
    const phone = platform === 'phone';
    const sortable = columns.filter((c) => c.sortable);
    const selectAll = (
        <Checkbox
            aria-label={selectAllLabel}
            checked={count > 0 && count === ids.length}
            indeterminate={count > 0 && count < ids.length}
            onChange={() => setSelected(count === ids.length ? [] : ids)}
            platform={platform}
        />
    );

    const heading = (column: TableColumn<unknown>) => {
        const direction = sort?.key === column.key ? sort.direction : undefined;
        const Arrow = direction === 'descending' ? ArrowDownIcon : ArrowUpIcon;
        return (
            <th
                key={column.key}
                scope="col"
                role="columnheader"
                aria-sort={column.sortable ? (direction ?? 'none') : undefined}
                data-align={column.align}
                style={{ width: column.width }}
            >
                {column.sortable ? (
                    <button
                        type="button"
                        className="hv-table-sort"
                        onClick={() => changeSort(nextSort(sort, column.key))}
                    >
                        {column.header}
                        <Arrow size={12} className="hv-table-arrow" data-on={on(direction)} />
                    </button>
                ) : (
                    column.header
                )}
            </th>
        );
    };

    return (
        <div
            {...rest}
            ref={ref}
            className={cx('hv-table', className)}
            data-platform={platform}
            data-sticky={on(stickyHeader)}
        >
            {phone && (selectable || sortable.length > 0) && rows.length > 0 && (
                <div className="hv-table-tools">
                    {selectable && selectAll}
                    {sortable.length > 0 && (
                        <Select
                            label={sortLabel}
                            platform={platform}
                            value={sort ? `${sort.direction}:${sort.key}` : ''}
                            options={[
                                { value: '', label: unsortedLabel },
                                ...sortable.flatMap((c) => [
                                    { value: `ascending:${c.key}`, label: `${c.header} ↑` },
                                    { value: `descending:${c.key}`, label: `${c.header} ↓` },
                                ]),
                            ]}
                            onChange={(value: string) => {
                                const at = value.indexOf(':');
                                if (at < 0) return changeSort(null);
                                const direction = value.slice(0, at) as TableSort['direction'];
                                changeSort({ key: value.slice(at + 1), direction });
                            }}
                        />
                    )}
                </div>
            )}
            {/* The scroll area takes focus so that a wide table can be scrolled by keyboard. */}
            <div
                className="hv-table-scroll"
                {...(!phone && { tabIndex: 0, role: 'region', 'aria-labelledby': `${id}-caption` })}
            >
                {/* Stacking the cells with CSS removes their table roles, so they are explicit. */}
                <table role="table" aria-labelledby={`${id}-caption`}>
                    <caption
                        id={`${id}-caption`}
                        className={hideCaption ? 'hv-sr-only' : 'hv-table-caption'}
                    >
                        {caption}
                    </caption>
                    <thead role="rowgroup" className={phone ? 'hv-sr-only' : undefined}>
                        <tr role="row">
                            {selectable && (
                                <td role="cell" className="hv-table-check">
                                    {!phone && selectAll}
                                </td>
                            )}
                            {phone
                                ? columns.map((c) => (
                                      <th key={c.key} scope="col" role="columnheader">
                                          {c.header}
                                      </th>
                                  ))
                                : columns.map(heading)}
                        </tr>
                    </thead>
                    <tbody role="rowgroup">
                        {shown.map((row) => {
                            const key = getId(row);
                            const name = columns[0] ? field(row, columns[0].key) : undefined;
                            return (
                                <tr key={key} role="row" data-selected={on(chosen.has(key))}>
                                    {selectable && (
                                        <td role="cell" className="hv-table-check">
                                            <Checkbox
                                                aria-label={formatSelect(String(name ?? key))}
                                                checked={chosen.has(key)}
                                                onChange={() => toggle(key)}
                                                platform={platform}
                                            />
                                        </td>
                                    )}
                                    {columns.map((c, i) =>
                                        i === 0 ? (
                                            <th
                                                key={c.key}
                                                scope="row"
                                                role="rowheader"
                                                data-align={c.align}
                                            >
                                                {cell(c, row)}
                                            </th>
                                        ) : (
                                            <td key={c.key} role="cell" data-align={c.align}>
                                                {phone && (
                                                    <span
                                                        className="hv-table-label"
                                                        aria-hidden="true"
                                                    >
                                                        {c.header}
                                                    </span>
                                                )}
                                                <span className="hv-table-value">
                                                    {cell(c, row)}
                                                </span>
                                            </td>
                                        ),
                                    )}
                                </tr>
                            );
                        })}
                        {!shown.length && (
                            <tr role="row">
                                <td
                                    role="cell"
                                    className="hv-table-empty"
                                    colSpan={columns.length + Number(selectable)}
                                >
                                    {empty}
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
            {pages > 1 && (
                <Pagination
                    count={pages}
                    page={page}
                    onChange={setPage}
                    label={caption}
                    platform={platform}
                />
            )}
        </div>
    );
}) as <T>(props: TableProps<T>) => ReactNode;
