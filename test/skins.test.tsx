import "./setup";

import assert from "node:assert/strict";
import test from "node:test";

import React from "react";
import { act } from "react";
import { createRoot, Root } from "react-dom/client";

import { BreadcrumbItem, BreadcrumbSkinProps } from "../core/useBreadcrumb";
import CssModulesBreadcrumb from "../css-modules/Breadcrumb";
import MuiBreadcrumb from "../mui/Breadcrumb";
import StyledBreadcrumb from "../styled/Breadcrumb";
import TailwindBreadcrumb from "../tailwind/Breadcrumb";
import VanillaBreadcrumb from "../vanilla/Breadcrumb";

const items: BreadcrumbItem[] = [
  { label: "HOME", href: "/", short: "H" },
  { label: "ASSET REGISTRY", href: "/asset-registry" },
  { label: "CABINET 12", href: "/asset-registry/cabinet-12" },
];

type Skin = (props: BreadcrumbSkinProps) => React.ReactNode;

const skins: [string, Skin][] = [
  ["vanilla", VanillaBreadcrumb],
  ["tailwind", TailwindBreadcrumb],
  ["css-modules", CssModulesBreadcrumb],
  ["styled", StyledBreadcrumb],
  ["mui", MuiBreadcrumb],
];

const renderLink = (item: BreadcrumbItem, _index: number, children: React.ReactNode) => (
  <a href={item.href}>{children}</a>
);

for (const [name, Skin] of skins) {
  test(`the ${name} skin renders a semantic trail`, () => {
    const errors: unknown[][] = [];
    const originalError = console.error;
    console.error = (...args: unknown[]) => {
      errors.push(args);
    };

    const host = document.createElement("div");
    document.body.appendChild(host);
    let root: Root | undefined;

    try {
      act(() => {
        root = createRoot(host);
        root.render(<Skin items={items} availableWidth={100000} renderLink={renderLink} ariaLabel='trail' />);
      });

      const nav = host.querySelector("nav");
      assert.ok(nav, "a nav element is required");
      assert.equal(nav?.getAttribute("aria-label"), "trail");
      assert.equal(host.querySelectorAll("ol").length, 1);

      const rows = Array.from(host.querySelectorAll('li:not([aria-hidden="true"])'));
      assert.equal(rows.length, 3);
      assert.equal(host.querySelectorAll('li[aria-hidden="true"]').length, 2);
      assert.equal(host.querySelectorAll('[aria-current="page"]').length, 1);
      assert.equal(host.querySelectorAll("a").length, 2, "the current page must not be a link");
      assert.equal((host.querySelector("ol")?.textContent ?? "").trim(), "HOME/ASSET REGISTRY/CABINET 12");

      act(() => root?.unmount());
    } finally {
      console.error = originalError;
    }

    assert.deepEqual(errors, [], `${name} logged React warnings`);
  });
}
