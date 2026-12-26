# Changelog

## 0.2.1

- `MosaicTile` no longer flashes an empty square. It loads its pictures first, leaves out broken ones, and keeps the old picture in place while the new one turns over it.

## 0.2.0

- `LiveTile` turns over when the text of its face changes, and turns to another face that has news.
- New `MosaicTile`: small pictures that turn over one at a time, like the People tile of Windows Phone.
- New tile faces: `TileFigure`, `TileText` and `TileChart`.
- The number on a `Tile` turns over when it changes.
- Pictures on a `LiveTile` with the `cycle` effect drift slowly.
- New `turnOver` animation.

## 0.1.2

- The headers of a phone's `Tabs` scroll under a finger, so that the ones past the edge can be reached.
- Swiping between `Tabs` on a phone also works when the panels scroll by themselves.
- Buttons no longer stay highlighted after a tap on touch screens.
- Pinch zoom works over controls that can be swiped.

## 0.1.1

- Quick taps and focused fields no longer zoom the page on phones.
- `Button` takes an `href` and becomes a link. `aria-current` marks the one for the current page.
- Toasts can carry a button, through `action`.
- Components no longer crash in test environments without `ResizeObserver` or `scrollIntoView`, such as jsdom.
- Closing a `Menu` or `Flyout` returns focus to its trigger in Safari too.
- `Expander` can keep its content while it is closed, with `keepMounted`.

## 0.1.0

First version.
