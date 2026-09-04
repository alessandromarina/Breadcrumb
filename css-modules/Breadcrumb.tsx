"use client";

import React from "react";

import { BreadcrumbSkinProps, useBreadcrumb } from "../core/useBreadcrumb";

import styles from "./Breadcrumb.module.css";

export type BreadcrumbCssModulesProps = BreadcrumbSkinProps & {
  className?: string;
};

function Breadcrumb({ renderLink, separator = "/", className, ...options }: BreadcrumbCssModulesProps) {
  const breadcrumb = useBreadcrumb(options);

  return (
    <nav {...breadcrumb.containerProps} className={className ? `${styles.root} ${className}` : styles.root}>
      <ol {...breadcrumb.listProps} className={styles.list}>
        {breadcrumb.entries.map((entry, index) => (
          <React.Fragment key={entry.key}>
            <li {...breadcrumb.getItemProps(entry)} className={styles.item}>
              {entry.kind === "item" && entry.isLink && renderLink ?
                renderLink(entry.item, entry.index, entry.text)
              : entry.text}
            </li>
            {index < breadcrumb.entries.length - 1 && (
              <li {...breadcrumb.separatorProps} className={styles.separator}>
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
