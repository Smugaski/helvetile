import { Tabs, ToggleButton, Typography, usePlatform, useTheme } from 'helvetile';
import { useState } from 'react';
import { Code } from './Code';
import type { ExampleInfo } from './examples';
import { url } from './router';

/** A live example with its source, on desktop or inside a phone. */
export function Example({ component, info }: { component: string; info: ExampleInfo }) {
    const { mode, accent, dir } = useTheme();
    const narrow = usePlatform() === 'phone';
    const [phone, setPhone] = useState(false);
    const [code, setCode] = useState(false);
    const query = new URLSearchParams({ mode, accent, dir: dir ?? 'ltr' });
    const { Component } = info;
    return (
        <section className="example" aria-labelledby={`example-${info.id}`}>
            <Typography variant="title" as="h3" id={`example-${info.id}`}>
                {info.title}
            </Typography>
            {info.text && <p>{info.text}</p>}
            {phone && !narrow ? (
                // A real 390 pixel page, so it shows the same switch a phone would make.
                <div className="example-phone">
                    <iframe
                        key={query.toString()}
                        title={`${info.title} on a phone`}
                        src={`${url(`/embed/${component}/${info.id}`)}?${query}`}
                    />
                </div>
            ) : (
                <div className="example-stage" data-example={info.id}>
                    <Component />
                </div>
            )}
            <div className="example-bar">
                {!narrow && (
                    <ToggleButton pressed={phone} onChange={setPhone}>
                        Phone form
                    </ToggleButton>
                )}
                <ToggleButton pressed={code} onChange={setCode}>
                    Code
                </ToggleButton>
            </div>
            {code && <Code source={info.source} label={`Source of ${info.title}`} />}
        </section>
    );
}

/** Shows several versions of a command, such as npm and pnpm. */
export function CodeTabs({ items }: { items: Record<string, string> }) {
    return (
        <Tabs
            label="Package manager"
            platform="desktop"
            items={Object.entries(items).map(([value, source]) => ({
                value,
                label: value,
                content: <Code source={source} label={`${value} command`} />,
            }))}
        />
    );
}
