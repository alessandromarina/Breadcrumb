"use client";

import React from "react";

import Box from "@mui/material/Box";
import { SxProps, Theme } from "@mui/material/styles";
import Typography from "@mui/material/Typography";

import { BreadcrumbSkinProps, useBreadcrumb } from "../core/useBreadcrumb";

export type BreadcrumbMuiProps = BreadcrumbSkinProps & {
  lastItemMaxWidth?: number | string;
  sx?: SxProps<Theme>;
  itemSx?: SxProps<Theme>;
  separatorSx?: SxProps<Theme>;
};

function asArray(sx: SxProps<Theme> | undefined) {
  return Array.isArray(sx) ? sx : [sx];
}

function Breadcrumb({
  renderLink,
  separator = "/",
  lastItemMaxWidth,
  sx,
  itemSx,
  separatorSx,
  ...options
}: BreadcrumbMuiProps) {
  const breadcrumb = useBreadcrumb(options);

  return (
    <Box
      component='nav'
      {...breadcrumb.containerProps}
      sx={[
        {
          display: "flex",
          minWidth: 0,
          flex: 1,
          overflow: "hidden",
          '&[data-breadcrumb-overflow="true"] > ol': { flexShrink: 1, maxWidth: "100%" },
        },
        ...asArray(sx),
      ]}>
      <Box
        component='ol'
        {...breadcrumb.listProps}
        sx={{
          display: "flex",
          alignItems: "center",
          flexShrink: 0,
          minWidth: 0,
          margin: 0,
          padding: 0,
          listStyle: "none",
        }}>
        {breadcrumb.entries.map((entry, index) => {
          const content = (
            <Typography
              component='span'
              sx={{
                fontSize: "inherit",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                minWidth: 0,
                maxWidth: entry.isLast && breadcrumb.isExhausted ? lastItemMaxWidth : undefined,
              }}>
              {entry.text}
            </Typography>
          );

          return (
            <React.Fragment key={entry.key}>
              <Box
                component='li'
                {...breadcrumb.getItemProps(entry)}
                sx={[
                  {
                    display: "flex",
                    alignItems: "center",
                    minWidth: 0,
                    flexShrink: 0,
                    fontSize: "0.875rem",
                    color: "text.secondary",
                    "& a": {
                      color: "primary.main",
                      textDecoration: "none",
                      "&:hover": { color: "primary.dark" },
                    },
                    '&[data-breadcrumb-clip="true"]': { flexShrink: 1, minWidth: "2ch" },
                    '&[aria-current="page"]': { color: "text.primary" },
                  },
                  ...asArray(itemSx),
                ]}>
                {entry.kind === "item" && entry.isLink && renderLink ?
                  renderLink(entry.item, entry.index, content)
                : content}
              </Box>
              {index < breadcrumb.entries.length - 1 && (
                <Box
                  component='li'
                  {...breadcrumb.separatorProps}
                  sx={[
                    {
                      display: "flex",
                      alignItems: "center",
                      flexShrink: 0,
                      mx: 1,
                      fontSize: "0.875rem",
                      color: "text.disabled",
                    },
                    ...asArray(separatorSx),
                  ]}>
                  {separator}
                </Box>
              )}
            </React.Fragment>
          );
        })}
      </Box>
    </Box>
  );
}

export default Breadcrumb;
