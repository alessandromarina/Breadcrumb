"use client";

import React from "react";

import { BreadcrumbSkinProps, useBreadcrumb } from "../core/useBreadcrumb";

export type BreadcrumbVanillaProps = BreadcrumbSkinProps & {
  className?: string;
  style?: React.CSSProperties;
};

const STYLES = `
.rb-root {
  --rb-font-size: 0.875rem;
  --rb-link: #1976d2;
  --rb-link-hover: #115293;
  --rb-label: rgba(0, 0, 0, 0.72);
  --rb-current: rgba(0, 0, 0, 0.87);
  --rb-separator: rgba(0, 0, 0, 0.26);
  --rb-gap: 8px;
  display: flex;
  min-width: 0;
  flex: 1;
  overflow: hidden;
}
.rb-root[data-breadcrumb-overflow="true"] .rb-list { flex-shrink: 1; max-width: 100%; }
.rb-list {
  display: flex;
  align-items: center;
  flex-shrink: 0;
  min-width: 0;
  margin: 0;
  padding: 0;
  list-style: none;
}
.rb-item {
  display: flex;
  align-items: center;
  min-width: 0;
  flex-shrink: 0;
  font-size: var(--rb-font-size);
  color: var(--rb-label);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.rb-item[data-breadcrumb-clip="true"] { flex-shrink: 1; min-width: 2ch; }
.rb-item[aria-current="page"] { color: var(--rb-current); }
.rb-item a {
  color: var(--rb-link);
  text-decoration: none;
}
.rb-item a:hover { color: var(--rb-link-hover); }
.rb-separator {
  display: flex;
  align-items: center;
  flex-shrink: 0;
  margin: 0 var(--rb-gap);
  color: var(--rb-separator);
  font-size: var(--rb-font-size);
}
`;

function Breadcrumb({ renderLink, separator = "/", className, style, ...options }: BreadcrumbVanillaProps) {
  const breadcrumb = useBreadcrumb(options);

  return (
    <nav
      {...breadcrumb.containerProps}
      className={className ? `rb-root ${className}` : "rb-root"}
      style={{ ...breadcrumb.containerProps.style, ...style }}>
      <style>{STYLES}</style>
      <ol {...breadcrumb.listProps} className='rb-list'>
        {breadcrumb.entries.map((entry, index) => (
          <React.Fragment key={entry.key}>
            <li {...breadcrumb.getItemProps(entry)} className='rb-item'>
              {entry.kind === "item" && entry.isLink && renderLink ?
                renderLink(entry.item, entry.index, entry.text)
              : entry.text}
            </li>
            {index < breadcrumb.entries.length - 1 && (
              <li {...breadcrumb.separatorProps} className='rb-separator'>
                {separator}
              </li>
            )}
          </React.Fragment>
        ))}
      </ol>
    </nav>
  );
}

export default Breadcrumb;
