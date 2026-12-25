import { Skeleton, Table, Typography } from 'helvetile';
import { useEffect, useState } from 'react';
import type { Entry } from '../site/catalog';
import { Example } from '../site/Example';
import { loadExamples, type ExampleInfo } from '../site/examples';
import { api, PropTable, Prose } from '../site/PropTable';

/** Examples, props and accessibility of one component. */
export default function ComponentPage({ entry }: { entry: Entry }) {
    const [examples, setExamples] = useState<ExampleInfo[]>();
    useEffect(() => {
        let stale = false;
        void loadExamples(entry.name).then((list) => !stale && setExamples(list));
        return () => {
            stale = true;
        };
    }, [entry.name]);
    const names = [entry.name, ...(entry.parts ?? []), ...(entry.hook ? [entry.hook] : [])];
    return (
        <>
            <Typography variant="header" as="h1">
                {entry.name}
            </Typography>
            <p className="lead">
                <Prose>{api[entry.name]?.description ?? ''}</Prose>
            </p>
            <p>
                <code>{`import { ${names.join(', ')} } from 'helvetile';`}</code>
            </p>
            <h2>Examples</h2>
            {!examples && <Skeleton height={160} />}
            {examples?.map((info) => (
                <Example key={info.id} component={entry.name} info={info} />
            ))}
            {(entry.keys || entry.notes) && <h2>Accessibility</h2>}
            {entry.notes?.map((note) => (
                <p key={note}>
                    <Prose>{note}</Prose>
                </p>
            ))}
            {entry.keys && (
                <Table
                    caption="Keyboard"
                    rows={entry.keys}
                    getId={([keys]) => keys}
                    columns={[
                        { key: '0', header: 'Key' },
                        { key: '1', header: 'What it does' },
                    ]}
                />
            )}
            <h2>Props</h2>
            {[entry.name, ...(entry.parts ?? [])].map((name) => (
                <PropTable key={name} component={name} />
            ))}
        </>
    );
}
