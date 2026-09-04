import React, { useCallback, useMemo, useState } from "react";

import { BreadcrumbItem } from "../../../core/useBreadcrumb";
import CssModulesBreadcrumb from "../../../css-modules/Breadcrumb";
import MuiBreadcrumb from "../../../mui/Breadcrumb";
import StyledBreadcrumb from "../../../styled/Breadcrumb";
import TailwindBreadcrumb from "../../../tailwind/Breadcrumb";
import VanillaBreadcrumb from "../../../vanilla/Breadcrumb";

const LEVELS: BreadcrumbItem[] = [
  { label: "HOME", href: "/", short: "H" },
  { label: "ASSET REGISTRY", href: "/asset-registry" },
  { label: "NORTH PLANT", href: "/asset-registry/north-plant" },
  { label: "CABINET 12", href: "/asset-registry/north-plant/cabinet-12" },
  { label: "METER 998877", href: "/asset-registry/north-plant/cabinet-12/meter-998877" },
  { label: "READINGS", href: "/asset-registry/north-plant/cabinet-12/meter-998877/readings" },
  { label: "HISTORY 2026", href: "/asset-registry/north-plant/cabinet-12/meter-998877/readings/2026" },
];

const TRAILS = {
  short: { items: LEVELS.slice(0, 3), widths: [340, 240, 185, 120, 70] },
  medium: { items: LEVELS.slice(0, 5), widths: [560, 400, 265, 200, 120, 70] },
  long: { items: LEVELS, widths: [800, 500, 330, 270, 190, 120, 60] },
};

const SKINS = [
  { name: "vanilla", subtitle: "zero dependencies", Skin: VanillaBreadcrumb },
  { name: "tailwind", subtitle: "utility classes", Skin: TailwindBreadcrumb },
  { name: "css-modules", subtitle: "scoped stylesheet", Skin: CssModulesBreadcrumb },
  { name: "styled", subtitle: "styled-components", Skin: StyledBreadcrumb },
  { name: "mui", subtitle: "sx and theme", Skin: MuiBreadcrumb },
];

export default function App() {
  const [trail, setTrail] = useState<keyof typeof TRAILS>("medium");
  const { items, widths } = TRAILS[trail];

  const renderLink = useCallback(
    (item: BreadcrumbItem, _index: number, children: React.ReactNode) => <a href={item.href}>{children}</a>,
    []
  );

  const rungs = useMemo(() => widths.map((width) => ({ width, key: `${trail}-${width}` })), [trail, widths]);

  return (
    <main style={{ width: 940, padding: 24, margin: "0 auto", fontSize: 13 }}>
      <header>
        <h1 style={{ fontSize: 19, margin: 0, letterSpacing: -0.2 }}>Breadcrumb</h1>
        <p style={{ margin: "6px 0 0", color: "#555", lineHeight: 1.5 }}>
          One headless core, five skins, the same trail measured against a shrinking budget. Each row gets less room
          than the one above it and gives up as little as it has to: full labels, then initials in the middle, then
          initials everywhere, then an ellipsis in place of the middle, then only the tail.
        </p>
      </header>

      <div style={{ display: "flex", gap: 16, alignItems: "center", margin: "18px 0" }}>
        <label style={{ display: "flex", gap: 6, alignItems: "center" }}>
          trail
          <select
            value={trail}
            onChange={(event) => setTrail(event.target.value as keyof typeof TRAILS)}
            style={{ font: "inherit", padding: "2px 6px" }}>
            <option value='short'>3 levels</option>
            <option value='medium'>5 levels</option>
            <option value='long'>7 levels</option>
          </select>
        </label>
        <span style={{ color: "#555" }}>
          {items.length} items, {widths.length} widths
        </span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {SKINS.map(({ name, subtitle, Skin }) => (
          <section
            key={name}
            style={{ background: "#fff", border: "1px solid #e3e5e8", borderRadius: 8, overflow: "hidden" }}>
            <div
              style={{
                padding: "8px 14px",
                borderBottom: "1px solid #eceef0",
                display: "flex",
                gap: 8,
                alignItems: "baseline",
              }}>
              <span style={{ fontWeight: 600 }}>{name}</span>
              <span style={{ fontSize: 11, color: "#777" }}>{subtitle}</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              {rungs.map(({ width, key }) => (
                <div
                  key={key}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    padding: "7px 14px",
                    borderTop: "1px solid #f2f3f5",
                  }}>
                  <span
                    style={{
                      width: 48,
                      flexShrink: 0,
                      fontSize: 11,
                      color: "#999",
                      textAlign: "right",
                      fontVariantNumeric: "tabular-nums",
                    }}>
                    {width}px
                  </span>
                  <div
                    data-rung={width}
                    style={{ width, flexShrink: 0, display: "flex", borderLeft: "2px solid #dfe2e6", paddingLeft: 8 }}>
                    <Skin
                      items={items}
                      availableWidth={width}
                      renderLink={renderLink}
                      ariaLabel={`${name} at ${width}px`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
