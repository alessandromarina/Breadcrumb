# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project follows
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-09-03

First release, extracted from a production Next.js application where the same component was bolted to
the app's router, theme and component wrappers.

### Added

- `core/useBreadcrumb.ts`: the whole behaviour with React as its only dependency and no styling.
  It owns the display ladder, the fit measurement, the collapse and the ARIA attributes.
- Five skins over that core: `vanilla/` (no dependencies), `tailwind/`, `css-modules/`, `styled/`
  and `mui/`.
- Routing independence: links are produced by a `renderLink` prop, so the component works with Next,
  react-router or a plain anchor.
- Self measurement: the trail observes its own container and measures against that box.
  `availableWidth` is now optional, and where it is given it caps the container instead of replacing
  the measurement.
- A five-rung default ladder: `full`, `short-middle`, `short-except-last`, `short-all`, `collapse`,
  the same four states the original component had plus the collapse, and below it a fallback that
  drops levels from the head behind a single leading ellipsis rather than letting the browser cut the
  row.
- Props for what used to be hard-coded: `modes`, `collapseAfter`, `getShortLabel`, `separator`,
  `ariaLabel`, plus the per-skin style escape hatches.
- Semantics: `<nav aria-label>` with `<ol>` and `<li>`, `aria-current="page"` on the last item,
  separators hidden from assistive technology, and the full label kept in `title` on every shortened
  item.
- 20 tests on `node:test` and jsdom, plus a Vite demo and a Playwright script that regenerates the
  images in `docs/`.

### Fixed

Carried over from the original component, and all of them found by measuring rather than by reading:

- The measurement cache keyed widths on `mode`, truncation and the **number** of items, so two
  different paths with the same depth collided and the second reused the first one's widths. The
  cache that was supposed to prevent this was cleared in an effect that ran _after_ the one choosing
  the mode.
- Widths were measured in a throwaway element appended to `document.body`, with the font size, the
  weight and the separator margin duplicated by hand from the rendered markup. The fit test now
  measures the rendered list.
- `nonLinkablePaths` patterns were interpolated into a `RegExp` without escaping, so a dot in a
  segment matched any character.
- The last item could be silently clipped by its own `text-overflow` before the ladder had finished
  stepping down, because a shrinking item hides the overflow the fit test looks for. Shrinking is now
  enabled only once the ladder is exhausted.
- Collapsing a five-item trail replaced a single label with an ellipsis and came out **wider** than
  not collapsing, so the default threshold is now six items, where it removes at least two.
- Once the ladder was exhausted the row overflowed and the browser clipped it, so either the deepest
  levels disappeared or half a glyph was left at the edge. The trail now drops levels from the head
  and says so with a single leading ellipsis (`... / READINGS / HISTORY 2026`, then
  `... / HISTORY 2026`), and only when one label is left does it shrink that label into its own
  ellipsis. No row is ever cut mid-glyph, and no row ever shows two ellipses.
- The fit test compared an integer `scrollWidth` against a budget handed down by the parent, and then
  allowed one further pixel of slack. Both errors point the same way, so a row up to about one and a
  half pixels wider than its own box was reported as fitting and the browser clipped it mid-glyph,
  leaving a sliver of a letter exactly where the next element in the bar begins. The budget is now
  the container's own box, both widths keep their fractions, and there is no slack.
