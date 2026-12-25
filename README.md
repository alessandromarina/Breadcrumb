# Breadcrumb: headless responsive breadcrumb for React

[![ci](https://img.shields.io/github/actions/workflow/status/alessandromarina/Breadcrumb/ci.yml?branch=main&style=flat-square&label=ci)](https://github.com/alessandromarina/Breadcrumb/actions/workflows/ci.yml)
[![license](https://img.shields.io/github/license/alessandromarina/Breadcrumb?style=flat-square)](LICENSE)
![React](https://img.shields.io/badge/React-18%2B-20232A?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)

A breadcrumb trail for React that shortens only as much as the available width requires. It measures
the rendered row against its container and steps down a ladder: full labels, then initials in the
middle, then initials everywhere, then an ellipsis in place of the middle, then the tail alone
behind a single ellipsis. No label is cut mid-glyph. It does not depend on a router, a theme or a
styling stack.

- Language: TypeScript
- Framework: React 18 or newer
- Version: 1.0.0
- License: MIT

## Author

- Alessandro Marina (AlessandroMarinaPode@gmail.com)

## Implementation status

Legend:

- 🟢: Implemented
- 🟡: Work in progress
- 🔴: Not implemented

| Feature                                                       | Status |
| ------------------------------------------------------------- | ------ |
| `useBreadcrumb`, headless core                                | 🟢     |
| Five-step ladder from full labels to a collapsed middle       | 🟢     |
| Levels dropped from the head once the ladder is exhausted     | 🟢     |
| Measurement against the container with `ResizeObserver`       | 🟢     |
| ARIA semantics, full label kept in the `title`                | 🟢     |
| Router-agnostic links through `renderLink`                    | 🟢     |
| Skins: vanilla, Tailwind, CSS Modules, styled-components, MUI | 🟢     |
| Tests on the behaviour and on every skin                      | 🟢     |

## Overview

![The same trail at five widths](docs/ladder.png)

![Five skins over the same core](docs/five-skins.png)

## Architecture: one core, several skins

All the behaviour lives in `core/useBreadcrumb.ts`: the ladder, the measurement, the collapse, the
ARIA attributes and the full label kept on shortened items. It contains no styling and its only
dependency is React.

Each skin is a thin component that spreads the props the hook hands out and paints them with its own
styling technology:

| Folder         | Styling                             | Extra dependency                           |
| -------------- | ----------------------------------- | ------------------------------------------ |
| `vanilla/`     | Inline styles + one `<style>` block | none                                       |
| `tailwind/`    | Utility classes                     | Tailwind CSS (build-time only)             |
| `css-modules/` | `*.module.css`                      | none at runtime                            |
| `styled/`      | CSS-in-JS                           | `styled-components` (or Emotion, same API) |
| `mui/`         | `sx` and the MUI theme              | `@mui/material`                            |

For another UI kit, take `vanilla/` and swap the elements for your kit's primitives. For shadcn/ui,
take `tailwind/`.

## Demo

```shell
cd examples/demo
npm install
npm run dev
```

Five skins, three trail lengths and one width per rung. `npm run screenshots` regenerates the images
above with Playwright and fails if any row would be clipped, if a trail shows two ellipses, or if
the page logs an error.

## Requirements

- `react` >= 18
- nothing else for `vanilla/` and `css-modules/`; see the table above for the others

## Installation

The package is not on npm. Copy the `core/` folder plus the one skin folder you want, or keep this
folder somewhere and reference it as a local dependency:

```json
"dependencies": {
  "responsive-breadcrumb": "file:../path/to/Breadcrumb"
}
```

Import the skin you use directly, as below. The root `index.ts` exports only the hook, so a project
does not pull in `styled-components` or MUI through a skin it does not use.

## Basic usage

```tsx
import { useCallback } from "react";
import Link from "next/link";

import Breadcrumb, { BreadcrumbItem } from "responsive-breadcrumb/vanilla";

const items: BreadcrumbItem[] = [
  { label: "HOME", href: "/", short: "H" },
  { label: "ASSET REGISTRY", href: "/asset-registry" },
  { label: "CABINET 12" },
];

function Trail() {
  const renderLink = useCallback(
    (item: BreadcrumbItem, index: number, children: React.ReactNode) => (
      <Link href={item.href as string}>{children}</Link>
    ),
    []
  );

  return <Breadcrumb items={items} renderLink={renderLink} ariaLabel='breadcrumb' />;
}
```

The last item is the page you are on, so it is never a link and carries `aria-current="page"`. An
item without `href` is rendered as text, so a non-navigable level in the middle needs no flag.

Give the trail a container whose width does not depend on the trail's own content, such as a flex
child with `min-width: 0` or a fixed width. The trail always observes that container and measures
against it. `availableWidth` only caps it: it sets the container's `max-width`, and it is the budget
for the first frame, before the observer has reported. The box the browser lays out and the budget
the ladder uses are therefore the same number, down to the sub-pixel.

## Props

Every skin takes the same props, plus its own styling props.

| Prop             | Type                                   | Required | Default                | Description                                                |
| ---------------- | -------------------------------------- | -------- | ---------------------- | ---------------------------------------------------------- |
| `items`          | `BreadcrumbItem[]`                     | yes      | -                      | `{ label, href?, short? }`. No `href` means no link.       |
| `renderLink`     | `(item, index, children) => ReactNode` | no       | -                      | Produces the anchor. Without it, nothing is a link.        |
| `availableWidth` | `number`                               | no       | self-measured          | Caps the container's width in px. Omit it to just observe. |
| `modes`          | `BreadcrumbDisplayMode[]`              | no       | the five below         | The ladder, tried in order.                                |
| `collapseAfter`  | `number`                               | no       | `6`                    | Items needed before the middle collapses into an ellipsis. |
| `getShortLabel`  | `(item) => string`                     | no       | `short`, else initials | How a label is shortened.                                  |
| `separator`      | `ReactNode`                            | no       | `"/"`                  | Rendered between items, hidden from assistive technology.  |
| `ariaLabel`      | `string`                               | no       | `"breadcrumb"`         | Accessible name of the `nav`.                              |

The default ladder, in order: `full`, `short-middle` (first and last full), `short-except-last`
(only the last stays full), `short-all`, `collapse`. Below the last rung the trail stops shortening
labels and drops levels from the head, marking them with a single leading ellipsis: `... / READINGS
/ HISTORY 2026`, then `... / HISTORY 2026`, then the current page alone, shrunk into its own
`text-overflow` ellipsis. The row never holds a second ellipsis or half a letter at the edge.

`short-except-last` differs from `short-middle` by the first item alone, so on a trail rooted in
something as short as `HOME` it saves around twenty pixels, often enough to keep the last label, the
page you are on, in full. Pass a shorter `modes` array if you want fewer steps.

Per-skin styling props:

| Skin          | Props                                                         |
| ------------- | ------------------------------------------------------------- |
| `vanilla`     | `className`, `style`, plus the CSS variables below            |
| `tailwind`    | `classNames` (`root`, `list`, `item`, `current`, `separator`) |
| `css-modules` | `className`, plus the CSS variables below                     |
| `styled`      | `className`                                                   |
| `mui`         | `sx`, `itemSx`, `separatorSx`, `lastItemMaxWidth`             |

`vanilla` and `css-modules` read these custom properties: `--rb-font-size`, `--rb-link`,
`--rb-link-hover`, `--rb-label`, `--rb-current`, `--rb-separator`, `--rb-gap`.

## Using the hook directly

```tsx
const trail = useBreadcrumb({ items, availableWidth });

<nav {...trail.containerProps} className='my-trail'>
  <ol {...trail.listProps}>
    {trail.entries.map((entry, index) => (
      <React.Fragment key={entry.key}>
        <li {...trail.getItemProps(entry)}>{entry.text}</li>
        {index < trail.entries.length - 1 && <li {...trail.separatorProps}>/</li>}
      </React.Fragment>
    ))}
  </ol>
</nav>;
```

`containerProps` carries the container ref, the aria label, the `max-width` derived from
`availableWidth` and, once even a single label overflows, `data-breadcrumb-overflow`. `listProps`
carries the ref that the fit test measures. `getItemProps` carries the `aria-current`, the `title`
of a shortened label and, once the ladder is exhausted, `data-breadcrumb-clip` on the last item.
Each entry exposes `text`, `isLast`, `isShortened`, `isLink` and the original `item`.

## How the fit works

CSS cannot turn a row of labels into initials, so the hook measures. It renders the current mode,
compares the list's width with the container's in a layout effect, and steps down one mode if the
row overflows. The step happens before the browser paints, so there is no visible flicker. The hook
only ever steps down, so it terminates: at worst it walks the ladder once.

Both widths keep their fractions: the container's comes from the `ResizeObserver` content rect, the
list's from `getBoundingClientRect()`. `scrollWidth` and `offsetWidth` are integers, so the hook
does not use them, and it adds no tolerance. With a budget a fraction of a pixel too generous, the
row overflows a box with `overflow: hidden` and the browser clips the last label mid-glyph, leaving
a sliver of a letter where the next element in the bar begins.

This has three consequences:

- Items do not shrink until the ladder is exhausted. A shrinking item would absorb the overflow with
  its own `text-overflow: ellipsis`, the measurement would report that everything fits, and the
  trail would keep a cut label instead of switching to initials. Shrinking comes after the ladder
  and after dropping levels from the head. The `data-breadcrumb-clip` and `data-breadcrumb-overflow`
  attributes set by the hook enable it.
- `collapse` saves space only from six items up. With five, replacing one middle label with `...`
  produces a _wider_ row than leaving it alone. Hence the default `collapseAfter` of 6.
- `availableWidth` caps the container and does not replace the measurement. A parent that computes
  the space from `offsetWidth` values rounds each of them, and its total can exceed the width the
  trail is given.

## Accessibility

`<nav aria-label>` around an `<ol>`, one `<li>` per item, `aria-current="page"` on the last one.
Separators sit in their own `<li aria-hidden="true">`, so a screen reader skips the punctuation.
Every shortened label keeps its full text in a `title`, also when the whole trail is down to
initials.

## Development

```shell
npm install
npm run format:check
npm run typecheck
npm test
```

The 20 tests use `node:test` and jsdom, and are bundled with esbuild before running so the skins are
exercised the way a bundler consumes them. Fifteen cover the behaviour: the ladder band by band, the
head-dropping fallback, the collapse threshold, the semantics, the `title`, no render loop with an
inline `items` array, a changing budget re-running the ladder, a budget half a pixel short of the
row. The other five are one smoke test per skin, asserting the same semantic markup and zero React
warnings.

jsdom has no layout engine, so widths, shrinking and overflow are checked in the browser with
`examples/demo` and `npm run screenshots`. The screenshot script measures every rendered row against
its box and exits non-zero if one of them would be clipped mid-glyph, if a trail shows two ellipses,
or if the page logs an error.

## Repository layout

| Path                                                       | Content                                           |
| ---------------------------------------------------------- | ------------------------------------------------- |
| `core/`                                                    | The hook, with all the behaviour and no styling   |
| `vanilla/`, `tailwind/`, `css-modules/`, `styled/`, `mui/` | One skin per folder                               |
| `examples/demo/`                                           | Vite app with the five skins side by side         |
| `test/`                                                    | Behaviour tests and one smoke test per skin       |
| `scripts/`                                                 | Test runner, which bundles with esbuild first     |
| `types/`                                                   | Declaration of `*.module.css` for this repository |
| `docs/`                                                    | Images of this README                             |

Contributions are welcome: `CONTRIBUTING.md` has the rules CI enforces. Release history is in
`CHANGELOG.md`.

## License

MIT, see `LICENSE`.
