import { accents, contrastRatio, pickForeground, Table, Typography } from 'helvetile';

const rows = Object.entries(accents).map(([name, color]) => ({
    name,
    color,
    text: pickForeground(color) === '#ffffff' ? 'White' : 'Black',
    white: contrastRatio(color, '#ffffff'),
    ours: contrastRatio(color, pickForeground(color)),
}));
const ratio = (value: number) => `${value.toFixed(1)} : 1`;

/** What is supported, and where the look differs from the original. */
export default function Accessibility() {
    return (
        <>
            <Typography variant="header" as="h1">
                Accessibility
            </Typography>
            <p className="lead">
                Every component is made for the keyboard, screen readers and high contrast. Each
                component page lists its keys.
            </p>
            <h2>What you get</h2>
            <ul>
                <li>
                    Roles, names and states from the ARIA patterns, or plain HTML where it exists.
                </li>
                <li>A visible focus outline of two pixels or more on everything you can reach.</li>
                <li>Focus that stays inside dialogs and returns where it was.</li>
                <li>
                    No movement when the device asks for reduced motion. Live tiles and progress
                    dots rest too.
                </li>
                <li>Windows high contrast themes, through forced colours.</li>
                <li>Right-to-left layouts, with arrows and swipes the other way round.</li>
                <li>Every built-in text can be translated through props.</li>
            </ul>
            <h2>What stays your job</h2>
            <ul>
                <li>Labels for icon buttons, lists and dialogs. They are required props.</li>
                <li>Text for pictures, and headings in order.</li>
                <li>Contrast of your own colours, if you replace the stock ones.</li>
            </ul>
            <h2>Where the look differs from the original</h2>
            <p>
                Metro came before today's contrast rules, and some of its colours do not meet them.
                Helvetile changes these on purpose.
            </p>
            <ul>
                <li>
                    <strong>Text on an accent.</strong> The original is always white. Here it is
                    black on light accents. Set <code>accentForeground: '#ffffff'</code> in your
                    theme for the original look.
                </li>
                <li>
                    <strong>Accent as text.</strong> It is made lighter or darker until it reaches
                    4.5 : 1 on the background.
                </li>
                <li>
                    <strong>Secondary text and hints.</strong> The greys are a little stronger.
                </li>
                <li>
                    <strong>Focus.</strong> The dotted outline is a solid one.
                </li>
            </ul>
            <Table
                caption="Text on each accent"
                rows={rows}
                getId={(row) => row.name}
                columns={[
                    {
                        key: 'name',
                        header: 'Accent',
                        sortable: true,
                        render: (row) => (
                            <span className="swatch-row">
                                <i style={{ background: row.color }} />
                                {row.name}
                            </span>
                        ),
                    },
                    {
                        key: 'white',
                        header: 'White text',
                        align: 'end',
                        sortable: true,
                        render: (row) => ratio(row.white),
                    },
                    { key: 'text', header: 'Helvetile uses' },
                    {
                        key: 'ours',
                        header: 'Its contrast',
                        align: 'end',
                        sortable: true,
                        render: (row) => ratio(row.ours),
                    },
                ]}
            />
        </>
    );
}
