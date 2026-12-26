/** One component page. */
export interface Entry {
    name: string;
    /** Other components documented on the same page. */
    parts?: string[];
    /** Hook documented on the same page. */
    hook?: string;
    /** Keyboard support: keys, then what they do. */
    keys?: [string, string][];
    /** Accessibility notes. */
    notes?: string[];
}

const OVERLAY: [string, string][] = [
    ['Tab, Shift+Tab', 'Moves through its controls and stays inside.'],
    ['Escape', 'Closes it and gives focus back to where it was.'],
];
const TEXT = 'The label, description and error are tied to the field, and an error is announced.';

/** Every component page, by group. */
export const catalog: { title: string; entries: Entry[] }[] = [
    {
        title: 'Layout and text',
        entries: [
            {
                name: 'Typography',
                parts: ['Link'],
                notes: ['`variant` sets the look and `as` the element. Keep headings in order.'],
            },
            { name: 'Stack', parts: ['Box'] },
            { name: 'Grid' },
            { name: 'Surface' },
            { name: 'Divider' },
        ],
    },
    {
        title: 'Buttons',
        entries: [
            {
                name: 'Button',
                parts: ['HyperlinkButton'],
                keys: [['Enter, Space', 'Presses it.']],
                notes: [
                    'While `loading`, the button keeps focus, ignores clicks and is marked busy.',
                ],
            },
            {
                name: 'IconButton',
                parts: ['BackButton'],
                notes: ['`label` is required, because an icon has no text to read out.'],
            },
            {
                name: 'ToggleButton',
                keys: [['Enter, Space', 'Turns it on or off.']],
                notes: ['Keep the same label in both states. The state is read out separately.'],
            },
            {
                name: 'SplitButton',
                keys: [
                    ['Tab', 'Moves between the action and the arrow.'],
                    ['Arrow down', 'On the arrow, opens the menu.'],
                ],
            },
        ],
    },
    {
        title: 'Inputs',
        entries: [
            {
                name: 'TextField',
                parts: ['PasswordField', 'TextArea', 'SearchBox', 'Field'],
                notes: [TEXT],
            },
            {
                name: 'NumberField',
                keys: [['Arrow up, Arrow down', 'Changes the value by one step.']],
                notes: [TEXT],
            },
            { name: 'Checkbox', keys: [['Space', 'Ticks or clears it.']] },
            {
                name: 'RadioGroup',
                parts: ['Radio'],
                keys: [['Arrow keys', 'Chooses the next or previous option.']],
            },
            {
                name: 'ToggleSwitch',
                keys: [['Space', 'Turns it on or off.']],
                notes: [
                    'Takes effect at once. Use a checkbox for choices that wait for a submit button.',
                ],
            },
            {
                name: 'Slider',
                keys: [
                    ['Arrow keys', 'Changes the value by one step.'],
                    ['Page up, Page down', 'Changes it by a larger step.'],
                    ['Home, End', 'Goes to the lowest or highest value.'],
                ],
            },
            { name: 'Rating', keys: [['Arrow keys', 'Changes the rating.']] },
            {
                name: 'FileUpload',
                notes: [
                    'Files can be dropped or chosen. The button always works without dragging.',
                ],
            },
        ],
    },
    {
        title: 'Pickers',
        entries: [
            {
                name: 'Select',
                keys: [
                    ['Enter, Space, Arrow down', 'Opens the list.'],
                    ['Arrow keys, Home, End', 'Moves in the list.'],
                    ['Letters', 'Jumps to an option.'],
                    ['Escape', 'Closes the list without a change.'],
                ],
            },
            {
                name: 'AutoSuggest',
                keys: [
                    ['Arrow keys', 'Moves through the suggestions while you keep typing.'],
                    ['Enter', 'Takes the suggestion.'],
                    ['Escape', 'Closes the list.'],
                ],
                notes: ['The number of suggestions is announced.'],
            },
            {
                name: 'DatePicker',
                keys: [['Arrow up, Arrow down', 'On a phone wheel, moves one value.']],
                notes: ['The order of day, month and year follows the locale.'],
            },
            { name: 'TimePicker' },
            {
                name: 'Calendar',
                keys: [
                    ['Arrow keys', 'Moves by a day or a week.'],
                    ['Page up, Page down', 'Moves by a month. With Shift, by a year.'],
                    ['Home, End', 'Goes to the start or end of the week.'],
                ],
            },
        ],
    },
    {
        title: 'Overlays',
        entries: [
            {
                name: 'Dialog',
                hook: 'useMessage',
                keys: OVERLAY,
                notes: ['The page behind cannot be reached or scrolled while it is open.'],
            },
            { name: 'Flyout', keys: OVERLAY },
            {
                name: 'Menu',
                parts: ['MenuItem', 'MenuGroup', 'SubMenu', 'ContextMenu'],
                keys: [
                    ['Arrow up, Arrow down', 'Moves through the items.'],
                    ['Arrow right, Arrow left', 'Opens and closes a submenu.'],
                    ['Letters', 'Jumps to an item.'],
                    ['Shift+F10', 'Opens a context menu.'],
                    ['Escape', 'Closes the menu.'],
                ],
                notes: [
                    'A context menu is easy to miss. Offer its commands somewhere visible too.',
                ],
            },
            {
                name: 'Tooltip',
                keys: [
                    ['Tab', 'Focusing the control shows the tip.'],
                    ['Escape', 'Hides it.'],
                ],
                notes: ['On phones a long press shows it. Do not put anything essential in one.'],
            },
            { name: 'SettingsFlyout', keys: OVERLAY },
            { name: 'CharmsBar', keys: OVERLAY },
        ],
    },
    {
        title: 'Feedback',
        entries: [
            {
                name: 'ProgressBar',
                parts: ['ProgressRing'],
                notes: ['Give each one a `label` that says what is loading.'],
            },
            {
                name: 'ToastProvider',
                hook: 'useToast',
                notes: [
                    'Toasts are read out without moving focus. The timer stops while one is hovered or focused.',
                ],
            },
            {
                name: 'MessageBar',
                notes: [
                    'Errors are announced at once, and other messages when the reader is idle.',
                ],
            },
            { name: 'Badge', notes: ['Use `label` to say what the number counts.'] },
            {
                name: 'Skeleton',
                notes: ['Hidden from screen readers. Mark the loading area with `aria-busy`.'],
            },
        ],
    },
    {
        title: 'Navigation',
        entries: [
            {
                name: 'AppBar',
                parts: ['ToolBar'],
                keys: [
                    ['Arrow keys', 'Moves between commands.'],
                    ['Escape', 'Closes the extra commands.'],
                ],
            },
            { name: 'NavBar' },
            { name: 'SplitView' },
            {
                name: 'Tabs',
                keys: [
                    ['Arrow left, Arrow right', 'Shows the previous or next tab.'],
                    ['Home, End', 'Shows the first or last tab.'],
                ],
                notes: ['On phones the headers loop visually, but each is read out once.'],
            },
            { name: 'Hub', parts: ['HubSection'] },
            { name: 'Panorama', parts: ['PanoramaItem'] },
            { name: 'Breadcrumbs' },
            { name: 'Pagination' },
            { name: 'Stepper' },
            {
                name: 'Accordion',
                parts: ['Expander'],
                keys: [['Enter, Space', 'Opens or closes a section.']],
            },
        ],
    },
    {
        title: 'Tiles',
        entries: [
            {
                name: 'Tile',
                notes: ['Give a number its meaning with `countLabel`, such as "2 missed calls".'],
            },
            {
                name: 'LiveTile',
                parts: ['TileFigure', 'TileText', 'TileChart'],
                notes: [
                    'When the text of a face changes, the tile turns to it. Changes are not announced, so use a toast for what cannot wait.',
                    'It rests while hovered or focused, and under reduced motion. Only the face on show is read out.',
                    'Hovering is not possible on touch screens, so offer a setting for `paused` on pages with many live tiles.',
                ],
            },
            {
                name: 'MosaicTile',
                notes: [
                    'The pictures are decoration and hidden from screen readers, so the title has to say what they are.',
                ],
            },
            {
                name: 'TileGrid',
                parts: ['TileGroup'],
                keys: [
                    ['Shift+Arrow keys', 'Moves the focused tile. The new position is read out.'],
                ],
            },
        ],
    },
    {
        title: 'Collections',
        entries: [
            { name: 'List', parts: ['ListItem'] },
            {
                name: 'ListView',
                keys: [
                    ['Arrow keys, Home, End, Page up, Page down', 'Moves through the items.'],
                    ['Space', 'Selects or clears the item.'],
                    ['Shift+Arrow keys', 'Extends the selection.'],
                    ['Ctrl+A', 'Selects everything.'],
                    ['Enter', 'Opens the item.'],
                ],
            },
            {
                name: 'LongListSelector',
                keys: [
                    ['Enter', 'On a header, opens the jump list.'],
                    ['Escape', 'Closes the jump list.'],
                ],
            },
            {
                name: 'SemanticZoom',
                notes: ['Pinching and Ctrl with the wheel always have a button beside them.'],
            },
            {
                name: 'FlipView',
                keys: [['Arrow left, Arrow right', 'Shows the previous or next item.']],
            },
        ],
    },
    {
        title: 'Data',
        entries: [
            {
                name: 'Table',
                keys: [['Enter, Space', 'On a heading, changes the sort.']],
                notes: ['It stays a table for screen readers in the stacked phone form.'],
            },
            {
                name: 'TreeView',
                keys: [
                    ['Arrow up, Arrow down', 'Moves through the entries.'],
                    ['Arrow right', 'Opens an entry, then moves into it.'],
                    ['Arrow left', 'Closes an entry, or moves to its parent.'],
                    ['Enter, Space', 'Selects the entry.'],
                    ['Letters', 'Jumps to an entry.'],
                ],
            },
            { name: 'Card' },
            { name: 'Avatar' },
            { name: 'Tag' },
            { name: 'Timeline' },
        ],
    },
    {
        title: 'Motion',
        entries: [{ name: 'Transition', parts: ['PageTransition', 'Tilt'] }],
    },
];

/** Address of a component page. */
export const componentPath = (name: string) => `/components/${name.toLowerCase()}`;

/** Finds a component page by the last part of its address. */
export const findEntry = (slug: string) =>
    catalog.flatMap((g) => g.entries).find((e) => e.name.toLowerCase() === slug);

/** Pages that are not about one component. */
export const guides = [
    { path: '/', title: 'Welcome' },
    { path: '/getting-started', title: 'Getting started' },
    { path: '/theming', title: 'Theming' },
    { path: '/theme-builder', title: 'Theme builder' },
    { path: '/phones', title: 'Phone forms' },
    { path: '/accessibility', title: 'Accessibility' },
    { path: '/motion', title: 'Motion' },
    { path: '/icons', title: 'Icons' },
    { path: '/demos/start', title: 'Demo: Start screen' },
    { path: '/demos/mail', title: 'Demo: Mail' },
];
