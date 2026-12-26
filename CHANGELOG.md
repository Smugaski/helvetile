# Changelog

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
