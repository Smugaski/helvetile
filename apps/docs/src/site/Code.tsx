import { Button, CopyIcon, useToast } from 'helvetile';
import { Fragment, useMemo } from 'react';

const TOKENS = new RegExp(
    [
        /(?<comment>\/\*[\s\S]*?\*\/|\/\/[^\n]*)/,
        /(?<string>'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`)/,
        /(?<tag><\/?[A-Za-z][\w.]*|\/?>(?=[\s<{),;]|$))/,
        /(?<keyword>\b(?:import|from|export|default|function|const|let|return|if|else|new|async|await|type|true|false|null|undefined)\b)/,
        /(?<number>\b\d+(?:\.\d+)?\b)/,
    ]
        .map((part) => part.source)
        .join('|'),
    'g',
);

/** Splits source into coloured pieces. */
function highlight(source: string) {
    const out = [];
    let at = 0;
    for (const match of source.matchAll(TOKENS)) {
        out.push(<Fragment key={at}>{source.slice(at, match.index)}</Fragment>);
        const kind = Object.entries(match.groups!).find(([, value]) => value !== undefined)![0];
        out.push(
            <span key={`t${match.index}`} className={`tok-${kind}`}>
                {match[0]}
            </span>,
        );
        at = match.index + match[0].length;
    }
    out.push(<Fragment key="end">{source.slice(at)}</Fragment>);
    return out;
}

/** A block of source with a copy button. */
export function Code({ source, label = 'Source code' }: { source: string; label?: string }) {
    const text = source.trim();
    const parts = useMemo(() => highlight(text), [text]);
    const toast = useToast();
    const copy = async () => {
        try {
            await navigator.clipboard.writeText(text);
            toast.show({ title: 'Copied', severity: 'success', duration: 2000 });
        } catch {
            toast.show({ title: 'Could not copy', message: 'Select the code instead.' });
        }
    };
    return (
        <div className="code">
            <pre tabIndex={0} role="region" aria-label={label}>
                <code>{parts}</code>
            </pre>
            <Button className="code-copy" icon={<CopyIcon />} onClick={copy}>
                Copy
            </Button>
        </div>
    );
}
