# Helvetile

React components in Microsoft's Metro design language.

Every component has two forms: Windows 8.1 on desktop and Windows Phone on small screens. They switch by themselves. Tabs become a swiping Pivot, a dropdown becomes a full-screen list, and date fields become looping wheels.

- About 60 components, from buttons and live tiles to tables and semantic zoom
- Dark and light, with the 20 Windows Phone accents or any colour of your own
- Made for the keyboard, screen readers, reduced motion and high contrast
- React is the only dependency. Styles are plain CSS

## Install

```sh
npm install helvetile
```

React 18 or later is needed.

```tsx
import { Button, ThemeProvider } from 'helvetile';
import 'helvetile/styles.css';
import 'helvetile/fonts.css'; // optional: Selawik, for systems without Segoe UI

export function App() {
    return (
        <ThemeProvider mode="dark" accent="violet">
            <Button variant="primary">Hello</Button>
        </ThemeProvider>
    );
}
```

Your page also needs `<meta name="viewport" content="width=device-width, initial-scale=1" />`, or phones get the desktop form.

## Theming

```tsx
const { mode, setMode, accent, setAccent } = useTheme();
```

`createTheme` changes colours, type, motion, the phone breakpoint and default props. The documentation has a theme builder that writes the code for you.

## Desktop and phone

Below 640 pixels everything takes its phone form. Force one with `platform`, on the provider or on a single component:

```tsx
<ThemeProvider platform="phone">…</ThemeProvider>
<Tabs platform="desktop" … />
```

## Documentation

Read it at **[smugaski.github.io/helvetile](https://smugaski.github.io/helvetile/)**. It has live examples in both forms, props, keyboard support and guides for every component.

The site is in `apps/docs`. To run it yourself:

```sh
npm install
npm run dev
```

## Licence

Apache 2.0. See `NOTICE` for the fonts and the projects whose measurements and timings this library follows.

Helvetile is not affiliated with or endorsed by Microsoft. Windows, Windows Phone and Segoe are trademarks of Microsoft.
