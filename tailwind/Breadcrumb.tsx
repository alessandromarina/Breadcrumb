"use client";

import React from "react";

import { BreadcrumbSkinProps, useBreadcrumb } from "../core/useBreadcrumb";

export type BreadcrumbTailwindClassNames = {
  root?: string;
  list?: string;
  item?: string;
  current?: string;
  separator?: string;
};

export type BreadcrumbTailwindProps = BreadcrumbSkinProps & {
  classNames?: BreadcrumbTailwindClassNames;
};

const DEFAULT_CLASS_NAMES: Required<BreadcrumbTailwindClassNames> = {
  root: "group flex flex-1 min-w-0 overflow-hidden",
  list: "flex items-center shrink-0 min-w-0 m-0 p-0 list-none group-data-[breadcrumb-overflow=true]:shrink group-data-[breadcrumb-overflow=true]:max-w-full",
  item: "flex items-center min-w-0 shrink-0 data-[breadcrumb-clip=true]:shrink data-[breadcrumb-clip=true]:min-w-[2ch] text-[0.875rem] text-gray-600 dark:text-gray-300 whitespace-nowrap overflow-hidden text-ellipsis [&>a]:text-blue-700 [&>a]:no-underline [&>a:hover]:text-blue-900 dark:[&>a]:text-blue-400",
  current: "text-gray-900 dark:text-gray-100",
  separator: "flex items-center shrink-0 mx-2 text-[0.875rem] text-gray-400",
};

function classes(...values: (string | false | undefined)[]) {
  return values.filter(Boolean).join(" ");
}

function Breadcrumb({ renderLink, separator = "/", classNames, ...options }: BreadcrumbTailwindProps) {
  const breadcrumb = useBreadcrumb(options);
  const style = { ...DEFAULT_CLASS_NAMES, ...classNames };

  return (
    <nav {...breadcrumb.containerProps} className={style.root}>
      <ol {...breadcrumb.listProps} className={style.list}>
        {breadcrumb.entries.map((entry, index) => (
          <React.Fragment key={entry.key}>
            <li
              {...breadcrumb.getItemProps(entry)}
              className={classes(style.item, entry.kind === "item" && entry.isLast && style.current)}>
              {entry.kind === "item" && entry.isLink && renderLink ?
                renderLink(entry.item, entry.index, entry.text)
              : entry.text}
            </li>
            {index < breadcrumb.entries.length - 1 && (
              <li {...breadcrumb.separatorProps} className={style.separator}>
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
