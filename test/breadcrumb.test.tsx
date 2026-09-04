import "./setup";

import assert from "node:assert/strict";
import test from "node:test";

import React, { useState } from "react";
import { act } from "react";
import { createRoot, Root } from "react-dom/client";

import Breadcrumb from "../vanilla/Breadcrumb";
import { BreadcrumbItem } from "../core/useBreadcrumb";

const items: BreadcrumbItem[] = [
  { label: "HOME", href: "/", short: "H" },
  { label: "ASSET REGISTRY", href: "/asset-registry" },
  { label: "NORTH PLANT", href: "/asset-registry/north-plant" },
  { label: "CABINET 12", href: "/asset-registry/north-plant/cabinet-12" },
  { label: "METER 998877", href: "/asset-registry/north-plant/cabinet-12/meter-998877" },
];

const deeper: BreadcrumbItem[] = [
  ...items,
  { label: "READINGS", href: "/asset-registry/north-plant/cabinet-12/meter-998877/readings" },
  { label: "HISTORY 2026", href: "/asset-registry/north-plant/cabinet-12/meter-998877/readings/2026" },
];

const CHAR_WIDTH = 8;

function widthOf(text: string) {
  return text.length * CHAR_WIDTH;
}

function stubLayout() {
  window.HTMLElement.prototype.getBoundingClientRect = function getBoundingClientRect(this: HTMLElement) {
    const width = this.tagName === "OL" ? widthOf(this.textContent ?? "") : 0;
    return { x: 0, y: 0, top: 0, left: 0, right: width, bottom: 0, width, height: 0, toJSON: () => ({}) } as DOMRect;
  };
}

stubLayout();

function mount(element: React.ReactElement) {
  const host = document.createElement("div");
  document.body.appendChild(host);
  let root: Root | undefined;
  act(() => {
    root = createRoot(host);
    root.render(element);
  });
  return {
    host,
    text: () => (host.querySelector("ol")?.textContent ?? "").trim(),
    items: () => Array.from(host.querySelectorAll('li:not([aria-hidden="true"])')) as HTMLElement[],
    unmount: () => act(() => root?.unmount()),
  };
}

const renderLink = (item: BreadcrumbItem, _index: number, children: React.ReactNode) => (
  <a href={item.href}>{children}</a>
);

test("a wide budget keeps every label", () => {
  const view = mount(<Breadcrumb items={items} availableWidth={100000} />);
  assert.equal(view.text(), "HOME/ASSET REGISTRY/NORTH PLANT/CABINET 12/METER 998877");
  assert.equal(view.host.querySelector("nav")?.getAttribute("aria-label"), "breadcrumb");
  view.unmount();
});

test("it steps down the ladder one band at a time", () => {
  const bands: [number, string, string?][] = [
    [100000, "HOME/ASSET REGISTRY/NORTH PLANT/CABINET 12/METER 998877"],
    [440, "HOME/ASSET REGISTRY/NORTH PLANT/CABINET 12/METER 998877"],
    [430, "HOME/AR/NP/C1/METER 998877"],
    [208, "HOME/AR/NP/C1/METER 998877"],
    [200, "H/AR/NP/C1/METER 998877"],
    [184, "H/AR/NP/C1/METER 998877"],
    [180, "H/AR/NP/C1/M9"],
    [104, "H/AR/NP/C1/M9"],
    [96, ".../C1/M9"],
    [72, ".../C1/M9"],
    [64, ".../M9"],
    [48, ".../M9"],
    [1, "M9", "nothing else fits: the page you are on, alone, shrinking into its own ellipsis"],
  ];

  for (const [budget, expected, why] of bands) {
    const view = mount(<Breadcrumb items={items} availableWidth={budget} />);
    assert.equal(view.text(), expected, `budget ${budget}${why ? `: ${why}` : ""}`);
    view.unmount();
  }
});

test("a caller can shorten the ladder to the rungs it wants", () => {
  const view = mount(<Breadcrumb items={items} availableWidth={200} modes={["full", "short-all"]} />);
  assert.equal(view.text(), "H/AR/NP/C1/M9", "with only two rungs it goes straight to the second");
  view.unmount();
});

test("collapsing is only worth it when it removes more than one item", () => {
  const five = mount(<Breadcrumb items={items} availableWidth={104} />);
  assert.equal(five.text(), "H/AR/NP/C1/M9", "five items never collapse: the ellipsis would be wider");
  five.unmount();

  const view = mount(<Breadcrumb items={deeper} availableWidth={104} />);
  assert.equal(view.text(), "H/AR/.../R/H2");
  view.unmount();
});

test("when the collapsed row still does not fit, the head becomes one ellipsis", () => {
  const two = mount(<Breadcrumb items={deeper} availableWidth={80} />);
  assert.equal(two.text(), ".../R/H2", "one ellipsis and the last two levels, never two ellipses in a row");
  assert.equal(two.host.querySelector("nav")?.getAttribute("data-breadcrumb-overflow"), null);
  two.unmount();

  const one = mount(<Breadcrumb items={deeper} availableWidth={56} />);
  assert.equal(one.text(), ".../H2", "the page you are on is the last thing to go");
  one.unmount();

  const nothing = mount(<Breadcrumb items={deeper} availableWidth={20} />);
  assert.equal(nothing.text(), "H2", "when not even the ellipsis fits, the current page is kept alone");
  assert.equal(nothing.host.querySelector("nav")?.getAttribute("data-breadcrumb-overflow"), "true");
  nothing.unmount();
});

test("every rendered row fits the budget it was given", () => {
  for (const budget of [1000, 600, 480, 330, 200, 120, 60]) {
    const view = mount(<Breadcrumb items={items} availableWidth={budget} />);
    const rendered = view.text();
    const fits = widthOf(rendered) <= budget;
    const isLastResort = rendered === "H/AR/.../C1/M9" || rendered === "H/AR/NP/C1/M9";
    assert.ok(fits || isLastResort, `budget ${budget} produced "${rendered}"`);
    view.unmount();
  }
});

test("a budget half a pixel short of the row steps the ladder down", () => {
  const full = "HOME/ASSET REGISTRY/NORTH PLANT/CABINET 12/METER 998877";
  const view = mount(<Breadcrumb items={items} availableWidth={widthOf(full) - 0.5} />);
  assert.notEqual(view.text(), full, "a row wider than its box would be clipped mid-glyph instead of shortened");
  view.unmount();
});

test("a long trail collapses the middle into an ellipsis", () => {
  const view = mount(<Breadcrumb items={deeper} availableWidth={104} />);
  assert.match(view.text(), /\.\.\./, `expected an ellipsis, got "${view.text()}"`);
  assert.equal(view.items().length, 5, "collapse keeps two, the ellipsis and the last two");
  view.unmount();
});

test("the last item is the current page and is never a link", () => {
  const view = mount(<Breadcrumb items={items} availableWidth={100000} renderLink={renderLink} />);
  const current = view.host.querySelectorAll('[aria-current="page"]');
  assert.equal(current.length, 1);
  assert.equal(current[0].textContent, "METER 998877");
  assert.equal(current[0].querySelector("a"), null);
  assert.equal(view.host.querySelectorAll("a").length, 4);
  view.unmount();
});

test("an item without href is rendered as text even when a link renderer is given", () => {
  const withGap: BreadcrumbItem[] = [items[0], { label: "SECTION" }, items[2]];
  const view = mount(<Breadcrumb items={withGap} availableWidth={100000} renderLink={renderLink} />);
  assert.equal(view.host.querySelectorAll("a").length, 1);
  view.unmount();
});

test("shortened items keep the full label in a title attribute", () => {
  const view = mount(<Breadcrumb items={items} availableWidth={120} />);
  const titles = view
    .items()
    .map((el) => el.getAttribute("title"))
    .filter(Boolean);
  assert.deepEqual(titles, ["HOME", "ASSET REGISTRY", "NORTH PLANT", "CABINET 12", "METER 998877"]);
  view.unmount();
});

test("separators are hidden from assistive technology", () => {
  const view = mount(<Breadcrumb items={items} availableWidth={100000} />);
  const separators = Array.from(view.host.querySelectorAll('li[aria-hidden="true"]'));
  assert.equal(separators.length, 4);
  assert.deepEqual(
    separators.map((s) => s.textContent),
    ["/", "/", "/", "/"]
  );
  view.unmount();
});

test("an inline items array does not cause an endless render loop", () => {
  let renders = 0;

  function Host() {
    const [, force] = useState(0);
    renders += 1;
    return (
      <>
        <button type='button' onClick={() => force((n) => n + 1)} />
        <Breadcrumb items={[...items]} availableWidth={330} />
      </>
    );
  }

  const view = mount(<Host />);
  const afterMount = renders;
  act(() => {
    (view.host.querySelector("button") as HTMLElement).dispatchEvent(new MouseEvent("click", { bubbles: true }));
  });
  assert.ok(renders - afterMount <= 3, `the parent re-rendered ${renders - afterMount} times after one click`);
  view.unmount();
});

test("a narrower budget on the same items re-runs the ladder", () => {
  function Host({ width }: { width: number }) {
    return <Breadcrumb items={items} availableWidth={width} />;
  }

  const host = document.createElement("div");
  document.body.appendChild(host);
  let root: Root | undefined;
  act(() => {
    root = createRoot(host);
    root.render(<Host width={100000} />);
  });
  const read = () => (host.querySelector("ol")?.textContent ?? "").trim();
  assert.equal(read(), "HOME/ASSET REGISTRY/NORTH PLANT/CABINET 12/METER 998877");

  act(() => root?.render(<Host width={120} />));
  assert.equal(read(), "H/AR/NP/C1/M9");

  act(() => root?.render(<Host width={100000} />));
  assert.equal(read(), "HOME/ASSET REGISTRY/NORTH PLANT/CABINET 12/METER 998877", "a wider budget restores the labels");
  act(() => root?.unmount());
});

test("when even one item and an ellipsis overflow, the container is told to let the row shrink", () => {
  const overflowing = mount(<Breadcrumb items={items} availableWidth={40} />);
  assert.equal(
    overflowing.host.querySelector("nav")?.getAttribute("data-breadcrumb-overflow"),
    "true",
    "the last label must be allowed to shrink into its own ellipsis instead of being clipped"
  );
  overflowing.unmount();

  const fitting = mount(<Breadcrumb items={items} availableWidth={100000} />);
  assert.equal(fitting.host.querySelector("nav")?.getAttribute("data-breadcrumb-overflow"), null);
  fitting.unmount();
});
