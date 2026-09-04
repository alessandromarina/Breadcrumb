# Contributing

Pull requests are welcome. The rules below are what CI enforces, so a change that follows them is a
change that merges.

## Before opening a pull request

```shell
npm install
npm run format:check
npm run typecheck
npm test
```

If you touched anything the demo renders, build it too:

```shell
cd examples/demo
npm install
npm run build
```

## What a change is expected to carry

- A test that fails before the change and passes after it. Bug fixes without a reproducing test are
  not merged, because nothing stops the bug from coming back.
- No new runtime dependency. `core/` depends on React and nothing else, and that is the point of it;
  a skin may depend on its own styling library, never on anything more.
- Formatting from `.prettierrc`, not from taste. Run the formatter, do not reformat code you did not
  touch.
- No comments explaining what the code does. If a function needs a comment to be understood, rename
  it or split it. Documentation for users lives in `README.md`.

## Where a change belongs

The split is the whole design, so keep it:

- **`core/useBreadcrumb.ts`** owns behaviour: the display ladder, the fit measurement, the collapse,
  the ARIA attributes and the `title` on shortened labels. It returns no style, no class name and no
  markup.
- **A skin** owns markup and appearance, and nothing else. If you find yourself deciding _which_
  label to show inside a skin, that logic belongs in the core.

## Anything about layout needs a browser

The jsdom tests cover the ladder, the collapse and the semantics, but jsdom has no layout engine: it
cannot tell you that a flexible item swallowed an overflow, or that a label got clipped. That class
of bug is only visible in `examples/demo`, so a pull request that touches widths, shrinking or
overflow carries a regenerated screenshot:

```shell
cd examples/demo
npm run screenshots
```

That script fails if the page logs a single error, so a green run also proves the demo works.

## Public API changes

The prop surface is deliberately narrow: the trail is data the caller owns, the component only
decides how much of it fits. New props need a use case the existing ones cannot serve. Open an issue
first, so the discussion happens before the code.
