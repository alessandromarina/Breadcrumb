# Breadcrumb

[![ci](https://img.shields.io/github/actions/workflow/status/alessandromarina/Breadcrumb/ci.yml?branch=main&style=flat-square&label=ci)](https://github.com/alessandromarina/Breadcrumb/actions/workflows/ci.yml)
[![license](https://img.shields.io/github/license/alessandromarina/Breadcrumb?style=flat-square)](LICENSE)
![React](https://img.shields.io/badge/React-18%2B-20232A?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)

A breadcrumb trail for React that gives up as little as it has to when space runs out. It measures
the rendered row against the space it actually has and steps down a ladder: full labels, then
initials in the middle, then initials everywhere, then an ellipsis in place of the middle, then the
tail alone behind a single ellipsis. Nothing is ever cut mid-glyph. It knows nothing about your
router, your theme or your styling stack.

![The same trail at five widths](docs/ladder.png)

![Five skins over the same core](docs/five-skins.png)

## Architecture: one core, several skins

All the behaviour lives in `core/useBreadcrumb.ts`: the ladder, the measurement, the collapse, the
ARIA attributes and the full label kept on shortened items. It contains no styling and depends on
nothing but React.

Each skin is a thin component that spreads the props the hook hands out and paints them with its own
styling technology:

| Folder         | Styling                             | Extra dependency                           |
| -------------- | ----------------------------------- | ------------------------------------------ |
| `vanilla/`     | Inline styles + one `<style>` block | none                                       |
| `tailwind/`    | Utility classes                     | Tailwind CSS (build-time only)             |
| `css-modules/` | `*.module.css`                      | none at runtime                            |
| `styled/`      | CSS-in-JS                           | `styled-components` (or Emotion, same API) |
| `mui/`         | `sx` and the MUI theme              | `@mui/material`                            |

**Using another UI kit?** Take `vanilla/` and swap the elements for your kit's primitives. If you use
shadcn/ui, take `tailwind/`.

## Demo

```shell
cd examples/demo
npm install
npm run dev
```

Five skins, three trail lengths and one width per rung, so you can watch the ladder step down.
`npm run screenshots` regenerates the images above with Playwright and fails if any row would be
clipped, if a trail shows two ellipses, or if the page logs a single error.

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

The last item is never a link: it is the page you are on, and it carries `aria-current="page"`. An
item without `href` is rendered as text, so a non-navigable level in the middle needs no flag.

Give the trail a container it can measure: one whose width does not depend on the trail's own
content, such as a flex child with `min-width: 0` or a fixed width. The trail always observes that
container and measures against it. `availableWidth` is a cap, not a substitute: it sets the
container's `max-width` and is used as the budget only for the very first frame, before the observer
has reported. The box the browser lays out and the budget the ladder trusts are therefore the same
number, down to the sub-pixel.

## Props

Every skin takes the same props, plus its own styling escape hatch.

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
labels and starts dropping levels from the head, marking them with a single leading ellipsis:
`... / READINGS / HISTORY 2026`, then `... / HISTORY 2026`, then the current page alone, shrunk into
its own `text-overflow` ellipsis. There is never a second ellipsis in the row and never half a
letter at the edge.

`short-except-last` differs from `short-middle` by the first item alone, so on a trail rooted in
something as short as `HOME` it buys around twenty pixels. That is not nothing: it is often exactly
the room needed to keep the last label, the page you are on, from being shortened. Pass a shorter
`modes` array if you want fewer steps.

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
`availableWidth` and `data-breadcrumb-overflow` once even a single label overflows; `listProps` the
ref the fit test measures; `getItemProps` the `aria-current`, the `title` of a shortened label and
`data-breadcrumb-clip` on the last item once the ladder is exhausted. Each entry exposes `text`,
`isLast`, `isShortened`, `isLink` and the original `item`.

## How the fit works, and why it is not CSS

A row of labels cannot decide on its own to become initials, so something has to measure. The hook
renders the current mode, compares the list's width against the container's width in a layout effect,
and steps down one mode if it overflows. The step happens before the browser paints, so there is no
visible flicker, and it is monotonic, so it terminates: at worst it walks the ladder once.

Both widths come from the same source and keep their fractions: the container's from the
`ResizeObserver` content rect, the list's from `getBoundingClientRect()`. Neither is an integer
property such as `scrollWidth` or `offsetWidth`, and there is no tolerance added on top. A budget
that is a fraction of a pixel too generous is not a rounding detail: the row then overflows a box
with `overflow: hidden` and the browser clips the last label mid-glyph, leaving a sliver of a letter
exactly where the next element in the bar begins.

Three consequences worth knowing:

- **Items do not shrink until the ladder is exhausted.** A shrinking item would absorb the overflow
  with its own `text-overflow: ellipsis`, the measurement would report that everything fits, and the
  trail would sit there with a shortened label instead of switching to initials. Shrinking is the
  last resort, after the ladder and after dropping levels from the head, and it is enabled by the
  `data-breadcrumb-clip` and `data-breadcrumb-overflow` attributes the hook sets.
- **`collapse` only pays off from six items up.** With five, replacing one middle label with `...`
  produces a _wider_ row than leaving it alone. Hence the default `collapseAfter` of 6.
- **A number from the parent is never trusted over the box.** A parent that computes the space from
  `offsetWidth` values rounds each of them, and its total can exceed the width the trail is actually
  given. `availableWidth` therefore caps the container instead of replacing the measurement.

## Accessibility

`<nav aria-label>` around an `<ol>`, one `<li>` per item, `aria-current="page"` on the last one,
separators in their own `<li aria-hidden="true">` so a screen reader reads the trail and not the
punctuation. Every shortened label keeps its full text in a `title`, which matters when the whole
trail is down to initials.

## License

MIT, see `LICENSE`.

## Development

```shell
npm install
npm run format:check
npm run typecheck
npm test
```

20 tests, `node:test` and jsdom, bundled with esbuild before running so the skins are exercised the
way a bundler consumes them: fifteen on the behaviour (the ladder band by band, the head-dropping
fallback, the collapse threshold, the semantics, the `title`, no render loop with an inline `items`
array, a changing budget re-running the ladder, a budget half a pixel short of the row) and one smoke
test per skin asserting the same semantic markup and zero React warnings.

jsdom has no layout engine, so anything about widths, shrinking or overflow has to be checked in the
browser: `examples/demo` and `npm run screenshots` are that check, and they are how the clipped-label
bug in the list above was found. The screenshot script is also a gate: it measures every rendered row
against its box and exits non-zero if one of them would be clipped mid-glyph, if a trail shows two
ellipses, or if the page logs a single error.

Contributions are welcome, `CONTRIBUTING.md` has the rules CI enforces. Release history is in
`CHANGELOG.md`.
