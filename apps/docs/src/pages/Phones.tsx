import { Table, Typography } from 'helvetile';
import { Code } from '../site/Code';

const forms = [
    ['Tabs', 'Tab strip', 'Pivot: large headers that swipe and loop'],
    ['Select', 'Dropdown', 'Expands in place, or fills the screen when long'],
    ['DatePicker, TimePicker', 'A dropdown for each part', 'Full-screen looping wheels'],
    ['Dialog', 'Band across the window', 'Drops from the top'],
    [
        'Menu, ContextMenu',
        'Popup beside the button',
        'Large items. A long press opens a context menu',
    ],
    ['AppBar', 'Labelled circles', 'Up to four circles. The dots show names and more'],
    ['Table', 'Rows and columns', 'One record for each row, with a sort picker'],
    ['Hub', 'Scrolls sideways', 'Stacks'],
    ['FlipView', 'Arrows', 'Swipe'],
    ['SplitView', 'Pane beside the content', 'Pane slides over the content'],
    ['SettingsFlyout', 'Panel at the edge', 'Full screen'],
    ['Buttons, tiles, list items', 'Colours invert on press', 'Tilt toward the finger'],
    ['Text fields, checkboxes, sliders', '2 pixel borders', '3 pixel borders and larger targets'],
].map(([name, desktop, phone]) => ({ name, desktop, phone }));

/** How the forms switch. */
export default function Phones() {
    return (
        <>
            <Typography variant="header" as="h1">
                Phone forms
            </Typography>
            <p className="lead">
                Windows and Windows Phone shared a style but not their controls. Helvetile has both,
                and picks one by the width of the window.
            </p>
            <p>
                Below 640 pixels, everything takes its phone form. You write the component once, and
                its value and open state survive the switch. Narrow this window to see it, or press{' '}
                <strong>Phone form</strong> under any example.
            </p>
            <Table
                caption="What changes"
                rows={forms}
                getId={(row) => row.name!}
                columns={[
                    { key: 'name', header: 'Component' },
                    { key: 'desktop', header: 'Desktop' },
                    { key: 'phone', header: 'Phone' },
                ]}
            />
            <h2>Choose yourself</h2>
            <Code
                label="Choosing a form"
                source={`
// Another width
<ThemeProvider theme={createTheme({ breakpoint: 800 })}>

// The whole app, or part of it
<ThemeProvider platform="phone">

// One component
<Tabs platform="desktop" … />`}
            />
            <h2>Your own components</h2>
            <Code
                label="usePlatform"
                source={`
const platform = usePlatform(); // 'desktop' or 'phone'

// Layout components take a value for each form
<Stack direction={{ desktop: 'row', phone: 'column' }}>`}
            />
            <h2>Server rendering</h2>
            <p>
                The server renders <code>defaultPlatform</code>, which is <code>desktop</code>. If
                you can tell a phone from the request, pass <code>defaultPlatform="phone"</code> to
                avoid a change after loading.
            </p>
        </>
    );
}
