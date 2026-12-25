import * as library from 'helvetile';
import { SearchBox, Typography, useToast, type IconProps } from 'helvetile';
import { useState, type ComponentType } from 'react';
import { Code } from '../site/Code';

const all = Object.entries(library).filter(([name]) => /^[A-Z]\w+Icon$/.test(name)) as [
    string,
    ComponentType<IconProps>,
][];

/** Every icon, with search. */
export default function Icons() {
    const [query, setQuery] = useState('');
    const toast = useToast();
    const found = all.filter(([name]) => name.toLowerCase().includes(query.trim().toLowerCase()));
    const copy = async (name: string) => {
        const line = `import { ${name} } from 'helvetile';`;
        try {
            await navigator.clipboard.writeText(line);
            toast.show({ title: 'Copied', message: line, duration: 2500 });
        } catch {
            toast.show({ title: line });
        }
    };
    return (
        <>
            <Typography variant="header" as="h1">
                Icons
            </Typography>
            <p className="lead">
                {all.length} icons drawn for this library. Each is its own component, so your bundle
                only holds the ones you use.
            </p>
            <Code
                label="Using icons"
                source={`
import { createIcon, MailIcon } from 'helvetile';

<MailIcon />               // hidden from screen readers
<MailIcon label="Mail" />  // read out
<MailIcon size={32} />`}
            />
            <SearchBox aria-label="Search icons" value={query} onChange={setQuery} />
            <p role="status">{found.length} icons</p>
            <ul className="icon-grid">
                {found.map(([name, Icon]) => (
                    <li key={name}>
                        <button type="button" onClick={() => copy(name)}>
                            <Icon size={32} />
                            <span>{name.replace(/Icon$/, '')}</span>
                        </button>
                    </li>
                ))}
            </ul>
        </>
    );
}
