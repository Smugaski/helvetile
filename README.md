# Helvetile

[![npm](https://img.shields.io/npm/v/helvetile?color=0050ef)](https://www.npmjs.com/package/helvetile)
[![CI](https://github.com/Smugaski/helvetile/actions/workflows/ci.yml/badge.svg)](https://github.com/Smugaski/helvetile/actions/workflows/ci.yml)
[![Licence](https://img.shields.io/npm/l/helvetile?label=licence&color=0050ef)](https://github.com/Smugaski/helvetile/blob/main/LICENSE)
[![Quality gate](https://sonarcloud.io/api/project_badges/measure?project=Smugaski_helvetile&metric=alert_status)](https://sonarcloud.io/summary/new_code?id=Smugaski_helvetile)
[![Maintainability](https://sonarcloud.io/api/project_badges/measure?project=Smugaski_helvetile&metric=sqale_rating)](https://sonarcloud.io/summary/new_code?id=Smugaski_helvetile)
[![Reliability](https://sonarcloud.io/api/project_badges/measure?project=Smugaski_helvetile&metric=reliability_rating)](https://sonarcloud.io/summary/new_code?id=Smugaski_helvetile)
[![Security](https://sonarcloud.io/api/project_badges/measure?project=Smugaski_helvetile&metric=security_rating)](https://sonarcloud.io/summary/new_code?id=Smugaski_helvetile)

React components in Microsoft's Metro design language.

![A Start screen on desktop, with a mail app on a phone in front of it](https://raw.githubusercontent.com/Smugaski/helvetile/main/.github/images/hero.png)

**[Documentation and live examples](https://smugaski.github.io/helvetile/)**

- About 60 components, from buttons and live tiles to tables and semantic zoom
- Two forms of each: Windows 8.1 on desktop and Windows Phone on small screens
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

## Desktop and phone

![One form on desktop and on a phone, and the phone's date wheels](https://raw.githubusercontent.com/Smugaski/helvetile/main/.github/images/desktop-and-phone.png)

The same code gives both. Tabs become a Pivot you swipe, a dropdown becomes a full-screen list, and date fields become looping wheels.

<img src="https://raw.githubusercontent.com/Smugaski/helvetile/main/.github/images/pivot.gif" width="270" alt="A phone mail app: the headers slide as you move between them, and the app bar rises to show more commands">

Below 640 pixels everything takes its phone form. Force one with `platform`, on the provider or on a single component:

```tsx
<ThemeProvider platform="phone">…</ThemeProvider>
<Tabs platform="desktop" … />
```

## Live tiles

![Tiles turning over to show new mail, people, steps and appointments](https://raw.githubusercontent.com/Smugaski/helvetile/main/.github/images/tiles.gif)

Tiles turn between a few faces, and turn over by themselves when a number or text changes. They rest while someone points at them, and stay still for people who prefer less motion.

```tsx
<LiveTile
    title="Mail"
    size="wide"
    href="/mail"
    faces={[
        <TileFigure value={unread} label="unread" />,
        <TileText title="Marla Harvey" lines={['Website updates']} />,
    ]}
/>
```

## Theming

![Four phone apps in violet, teal, orange and magenta, two dark and two light](https://raw.githubusercontent.com/Smugaski/helvetile/main/.github/images/themes.png)

```tsx
const { mode, setMode, accent, setAccent } = useTheme();
```

`createTheme` changes colours, type, motion, the phone breakpoint and default props. The documentation has a theme builder that writes the code for you.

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
