'use client';
import {
    forwardRef,
    useRef,
    type CSSProperties,
    type HTMLAttributes,
    type KeyboardEvent,
    type ReactNode,
} from 'react';
import { ChevronRightIcon } from '../icons/index.js';
import {
    cx,
    on,
    useControlled,
    useDomId,
    useMergedRef,
    type BaseProps,
    isRtl,
} from '../internal/util.js';
import { useRovingFocus } from '../internal/roving.js';
import { useComponentProps, usePlatform } from '../theme/context.js';

/** One entry of a {@link TreeView}. */
export interface TreeNode {
    /** Unique id. */
    id: string;
    /** Text of the entry. */
    label: string;
    /** Icon before the text. */
    icon?: ReactNode;
    /** Entries inside this one. */
    children?: TreeNode[];
    disabled?: boolean;
}

/** Props for {@link TreeView}. */
export interface TreeViewProps
    extends Omit<HTMLAttributes<HTMLUListElement>, 'children' | 'onSelect'>, BaseProps {
    /** The entries at the top. */
    nodes: TreeNode[];
    /** Accessible name. */
    label: string;
    /** Ids of the open entries, when you control them. */
    expanded?: string[];
    /** Ids open at the start. */
    defaultExpanded?: string[];
    /** Called with the ids of the open entries. */
    onExpandedChange?: (ids: string[]) => void;
    /** Id of the selected entry, when you control it. */
    selected?: string | null;
    /** Id selected at the start. */
    defaultSelected?: string | null;
    /** Called with the id of the selected entry. */
    onSelectedChange?: (id: string | null) => void;
}

/** A tree of entries that open and close. Arrow keys move, and typing jumps to an entry. */
export const TreeView = forwardRef<HTMLUListElement, TreeViewProps>(function TreeView(props, ref) {
    const {
        nodes,
        label,
        expanded: expandedProp,
        defaultExpanded = [],
        onExpandedChange,
        selected: selectedProp,
        defaultSelected = null,
        onSelectedChange,
        platform: platformProp,
        className,
        ...rest
    } = useComponentProps('TreeView', props);
    const platform = usePlatform(platformProp);
    const own = useRef<HTMLUListElement>(null);
    const merged = useMergedRef(own, ref);
    const id = useDomId();
    const [expanded, setExpanded] = useControlled(expandedProp, defaultExpanded, onExpandedChange);
    const [selected, setSelected] = useControlled<string | null>(
        selectedProp,
        defaultSelected,
        onSelectedChange,
    );
    const roving = useRovingFocus(own, {
        orientation: 'vertical',
        loop: false,
        items: '[role=treeitem]',
        current: '[aria-selected=true]',
        typeahead: true,
    });

    const toggle = (key: string, open: boolean) => {
        if (open === expanded.includes(key)) return;
        setExpanded(open ? [...expanded, key] : expanded.filter((e) => e !== key));
    };
    const onItemKey = (e: KeyboardEvent<HTMLDivElement>, node: TreeNode) => {
        if (e.altKey || e.ctrlKey || e.metaKey) return;
        const el = e.currentTarget;
        const rtl = isRtl(el);
        const open = expanded.includes(node.id);
        const parent = !!node.children?.length;
        if (e.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) {
            if (parent && !open) toggle(node.id, true);
            else if (parent)
                el.nextElementSibling
                    ?.querySelector<HTMLElement>('[role=treeitem]:not([aria-disabled=true])')
                    ?.focus();
        } else if (e.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) {
            if (parent && open) toggle(node.id, false);
            else
                (el.closest('[role=group]')?.previousElementSibling as HTMLElement | null)?.focus();
        } else if (e.key === 'Enter' || e.key === ' ') {
            setSelected(node.id);
        } else {
            return;
        }
        e.preventDefault();
    };

    const draw = (list: TreeNode[], level: number, path: string): ReactNode =>
        list.map((node, i) => {
            const parent = !!node.children?.length;
            const open = parent && expanded.includes(node.id);
            const groupId = `${path}-${i}`;
            return (
                <li key={node.id} role="none">
                    {/* Named by its own label, or the owned entries would be read out with it. */}
                    <div
                        role="treeitem"
                        aria-labelledby={`${groupId}-label`}
                        tabIndex={-1}
                        aria-level={level}
                        aria-expanded={parent ? open : undefined}
                        aria-owns={open ? groupId : undefined}
                        aria-selected={selected === node.id}
                        aria-disabled={node.disabled || undefined}
                        className="hv-tree-item"
                        style={{ '--hv-level': level - 1 } as CSSProperties}
                        onKeyDown={(e) => onItemKey(e, node)}
                        onClick={() => {
                            if (node.disabled) return;
                            setSelected(node.id);
                            // A finger is too large for the arrow alone.
                            if (platform === 'phone') toggle(node.id, !open);
                        }}
                        onDoubleClick={() => {
                            if (platform === 'desktop' && !node.disabled) toggle(node.id, !open);
                        }}
                    >
                        <span
                            className="hv-tree-arrow"
                            data-open={on(open)}
                            onClick={(e) => {
                                if (!parent || node.disabled) return;
                                e.stopPropagation();
                                toggle(node.id, !open);
                            }}
                            onDoubleClick={(e) => e.stopPropagation()}
                        >
                            {parent && <ChevronRightIcon size={12} className="hv-mirror" />}
                        </span>
                        {node.icon}
                        <span id={`${groupId}-label`} className="hv-tree-label">
                            {node.label}
                        </span>
                    </div>
                    {open && (
                        <ul id={groupId} role="group">
                            {draw(node.children!, level + 1, groupId)}
                        </ul>
                    )}
                </li>
            );
        });

    return (
        <ul
            {...rest}
            ref={merged}
            role="tree"
            aria-label={label}
            className={cx('hv-tree', className)}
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
            {draw(nodes, 1, id)}
        </ul>
    );
});
