"use client";

import React from "react";

import styled from "styled-components";

import { BreadcrumbSkinProps, useBreadcrumb } from "../core/useBreadcrumb";

export type BreadcrumbStyledProps = BreadcrumbSkinProps & {
  className?: string;
};

const Root = styled.nav`
  display: flex;
  min-width: 0;
  flex: 1;
  overflow: hidden;

  &[data-breadcrumb-overflow="true"] > ol {
    flex-shrink: 1;
    max-width: 100%;
  }
`;

const List = styled.ol`
  display: flex;
  align-items: center;
  flex-shrink: 0;
  min-width: 0;
  margin: 0;
  padding: 0;
  list-style: none;
`;

const Item = styled.li`
  display: flex;
  align-items: center;
  min-width: 0;
  flex-shrink: 0;
  font-size: 0.875rem;
  color: rgba(0, 0, 0, 0.72);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;

  &[data-breadcrumb-clip="true"] {
    flex-shrink: 1;
    min-width: 2ch;
  }

  &[aria-current="page"] {
    color: rgba(0, 0, 0, 0.87);
  }

  a {
    color: #1976d2;
    text-decoration: none;
  }

  a:hover {
    color: #115293;
  }
`;

const Separator = styled.li`
  display: flex;
  align-items: center;
  flex-shrink: 0;
  margin: 0 8px;
  font-size: 0.875rem;
  color: rgba(0, 0, 0, 0.26);
`;

function Breadcrumb({ renderLink, separator = "/", className, ...options }: BreadcrumbStyledProps) {
  const breadcrumb = useBreadcrumb(options);

  return (
    <Root {...breadcrumb.containerProps} className={className}>
      <List {...breadcrumb.listProps}>
        {breadcrumb.entries.map((entry, index) => (
          <React.Fragment key={entry.key}>
            <Item {...breadcrumb.getItemProps(entry)}>
              {entry.kind === "item" && entry.isLink && renderLink ?
                renderLink(entry.item, entry.index, entry.text)
              : entry.text}
            </Item>
            {index < breadcrumb.entries.length - 1 && <Separator {...breadcrumb.separatorProps}>{separator}</Separator>}
          </React.Fragment>
        ))}
      </List>
    </Root>
  );
}

export default Breadcrumb;
