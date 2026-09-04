import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

export type BreadcrumbItem = {
  label: string;
  href?: string;
  short?: string;
};

export type BreadcrumbDisplayMode = "full" | "short-middle" | "short-except-last" | "short-all" | "collapse";

export type BreadcrumbOptions = {
  items: BreadcrumbItem[];
  availableWidth?: number;
  modes?: BreadcrumbDisplayMode[];
  collapseAfter?: number;
  getShortLabel?: (item: BreadcrumbItem) => string;
  ariaLabel?: string;
};

export type BreadcrumbEntry =
  | {
      kind: "item";
      key: string;
      item: BreadcrumbItem;
      index: number;
      text: string;
      isLast: boolean;
      isShortened: boolean;
      isLink: boolean;
    }
  | { kind: "ellipsis"; key: string; text: string; isLast: false };

type DivProps = React.HTMLAttributes<HTMLElement> & {
  "data-breadcrumb-clip"?: "true";
  "data-breadcrumb-overflow"?: "true";
};

export type BreadcrumbApi = {
  containerProps: DivProps & { ref: React.RefCallback<HTMLElement> };
  listProps: DivProps & { ref: React.RefCallback<HTMLElement> };
  entries: BreadcrumbEntry[];
  getItemProps: (entry: BreadcrumbEntry) => DivProps;
  separatorProps: DivProps;
  mode: BreadcrumbDisplayMode;
  isExhausted: boolean;
  isOverflowing: boolean;
};

export type BreadcrumbSkinProps = BreadcrumbOptions & {
  renderLink?: (item: BreadcrumbItem, index: number, children: React.ReactNode) => React.ReactNode;
  separator?: React.ReactNode;
};

export const BREADCRUMB_DEFAULTS = {
  modes: ["full", "short-middle", "short-except-last", "short-all", "collapse"] as BreadcrumbDisplayMode[],
  collapseAfter: 6,
  ellipsis: "...",
  tailFallback: [2, 1],
} as const;

export function initials(label: string) {
  const words = label.split(/\s+/).filter(Boolean);
  if (words.length === 0) {
    return label.slice(0, 1);
  }
  return words.map((word) => word[0]).join("");
}

export function useBreadcrumb({
  items,
  availableWidth,
  modes = BREADCRUMB_DEFAULTS.modes,
  collapseAfter = BREADCRUMB_DEFAULTS.collapseAfter,
  getShortLabel,
  ariaLabel = "breadcrumb",
}: BreadcrumbOptions): BreadcrumbApi {
  const containerRef = useRef<HTMLElement | null>(null);
  const listRef = useRef<HTMLElement | null>(null);
  const setContainerRef = useCallback((node: HTMLElement | null) => {
    containerRef.current = node;
  }, []);
  const setListRef = useCallback((node: HTMLElement | null) => {
    listRef.current = node;
  }, []);
  const [measuredWidth, setMeasuredWidth] = useState(0);
  const [fit, setFit] = useState({ key: "", index: 0, tail: 0, overflowing: false });

  const budget = measuredWidth > 0 ? measuredWidth : (availableWidth ?? 0);
  const signature = useMemo(() => items.map((item) => `${item.label}|${item.href ?? ""}`).join("\n"), [items]);
  const fitKey = `${signature}#${budget}`;
  const modeIndex = fit.key === fitKey ? fit.index : 0;
  const tailIndex = fit.key === fitKey ? fit.tail : 0;
  const isOverflowing = fit.key === fitKey ? fit.overflowing : false;
  const mode = modes[Math.min(modeIndex, modes.length - 1)] ?? "full";
  const tailSteps = useMemo(
    () => BREADCRUMB_DEFAULTS.tailFallback.filter((kept) => kept < items.length),
    [items.length]
  );
  const keptTail = tailIndex > 0 ? tailSteps[tailIndex - 1] : 0;

  const shortLabel = useCallback(
    (item: BreadcrumbItem) => (getShortLabel ? getShortLabel(item) : (item.short ?? initials(item.label))),
    [getShortLabel]
  );

  const entries = useMemo<BreadcrumbEntry[]>(() => {
    const textFor = (item: BreadcrumbItem, index: number) => {
      const isFirst = index === 0;
      const isLast = index === items.length - 1;

      switch (mode) {
        case "full":
          return item.label;
        case "short-middle":
          return isFirst || isLast ? item.label : shortLabel(item);
        case "short-except-last":
          return isLast ? item.label : shortLabel(item);
        default:
          return shortLabel(item);
      }
    };

    const toEntry = (item: BreadcrumbItem, index: number): BreadcrumbEntry => {
      const text = textFor(item, index);
      const isLast = index === items.length - 1;
      return {
        kind: "item",
        key: `${item.href ?? item.label}-${index}`,
        item,
        index,
        text,
        isLast,
        isShortened: text !== item.label,
        isLink: Boolean(item.href) && !isLast,
      };
    };

    const ellipsis: BreadcrumbEntry = {
      kind: "ellipsis",
      key: "ellipsis",
      text: BREADCRUMB_DEFAULTS.ellipsis,
      isLast: false,
    };

    const all = items.map(toEntry);
    if (keptTail > 0) {
      const tail = all.slice(-keptTail);
      return isOverflowing ? tail : [ellipsis, ...tail];
    }
    if (mode !== "collapse" || all.length < collapseAfter) {
      return all;
    }

    return [all[0], all[1], ellipsis, all[all.length - 2], all[all.length - 1]];
  }, [items, mode, collapseAfter, keptTail, isOverflowing, shortLabel]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return;
    }

    const observer = new ResizeObserver((observed) => {
      for (const entry of observed) {
        setMeasuredWidth(entry.contentRect.width);
      }
    });

    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list || budget <= 0) {
      return;
    }

    const overflowing = list.getBoundingClientRect().width > budget;
    if (overflowing && modeIndex < modes.length - 1) {
      setFit({ key: fitKey, index: modeIndex + 1, tail: tailIndex, overflowing: false });
      return;
    }
    if (overflowing && tailIndex < tailSteps.length) {
      setFit({ key: fitKey, index: modeIndex, tail: tailIndex + 1, overflowing: false });
      return;
    }
    if (overflowing && !isOverflowing) {
      setFit({ key: fitKey, index: modeIndex, tail: tailIndex, overflowing: true });
    }
  }, [budget, fitKey, modeIndex, modes.length, mode, tailIndex, tailSteps.length, keptTail, isOverflowing]);

  const containerProps = useMemo(
    () => ({
      ref: setContainerRef,
      "aria-label": ariaLabel,
      "data-breadcrumb-overflow": isOverflowing ? ("true" as const) : undefined,
      style: availableWidth === undefined ? undefined : { maxWidth: availableWidth },
    }),
    [setContainerRef, ariaLabel, isOverflowing, availableWidth]
  );

  const isExhausted = modeIndex >= modes.length - 1;

  const getItemProps = useCallback(
    (entry: BreadcrumbEntry): DivProps => ({
      "aria-current": entry.kind === "item" && entry.isLast ? "page" : undefined,
      title: entry.kind === "item" && entry.isShortened ? entry.item.label : undefined,
      "data-breadcrumb-clip": entry.isLast && isExhausted ? "true" : undefined,
    }),
    [isExhausted]
  );

  return {
    containerProps,
    listProps: { ref: setListRef },
    entries,
    getItemProps,
    separatorProps: { "aria-hidden": true },
    mode,
    isExhausted,
    isOverflowing,
  };
}

export default useBreadcrumb;
