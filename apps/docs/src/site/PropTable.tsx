import { Table, Typography, type TableColumn } from 'helvetile';
import props from '../props.json';

interface Prop {
    name: string;
    type: string;
    required: boolean;
    default?: string;
    description: string;
}

/** Name, description and props of every documented component. */
export const api = props as unknown as Record<string, { description: string; props: Prop[] }>;

/** Shows `code` marks inside plain text. */
export function Prose({ children }: { children: string }) {
    return children
        .split(/(`[^`]+`)/)
        .map((part, i) => (part.startsWith('`') ? <code key={i}>{part.slice(1, -1)}</code> : part));
}

const columns: TableColumn<Prop>[] = [
    {
        key: 'name',
        header: 'Prop',
        render: (p) => (
            <code>
                {p.name}
                {p.required && <span className="required"> required</span>}
            </code>
        ),
    },
    { key: 'type', header: 'Type', render: (p) => <code className="type">{p.type}</code> },
    { key: 'default', header: 'Default', render: (p) => p.default && <code>{p.default}</code> },
    { key: 'description', header: 'Description', render: (p) => <Prose>{p.description}</Prose> },
];

/** The props of one component, generated from its source. */
export function PropTable({ component }: { component: string }) {
    const entry = api[component];
    if (!entry) return null;
    const rows = [...entry.props].sort((a, b) => Number(b.required) - Number(a.required));
    return (
        <section className="props">
            <Typography variant="title" as="h3">
                {component}
            </Typography>
            {rows.length > 0 && (
                <Table
                    caption={`Props of ${component}`}
                    hideCaption
                    columns={columns}
                    rows={rows}
                    getId={(p) => p.name}
                />
            )}
            <p className="fine">
                Other attributes go to the component's element, along with <code>className</code>{' '}
                and <code>style</code>.
            </p>
        </section>
    );
}
