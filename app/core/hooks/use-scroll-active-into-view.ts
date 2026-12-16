"use client";

import { useEffect, useRef } from "react";
import { ACTIVE_ITEM_SELECTOR } from "./constants/scroll.constants";

/**
 * For a horizontal swipe rail of links: centers the current page's item (`aria-current="page"`)
 * whenever `activeKey` changes. Attach the returned ref to the scrolling element.
 */
export const useScrollActiveIntoView = <T extends HTMLElement>(activeKey: string) => {
  const containerRef = useRef<T>(null);

  useEffect(() => {
    const container = containerRef.current;
    const activeItem = container?.querySelector<HTMLElement>(ACTIVE_ITEM_SELECTOR);

    if (!container || !activeItem) return;

    container.scrollLeft =
      activeItem.offsetLeft - (container.clientWidth - activeItem.offsetWidth) / 2;
  }, [activeKey]);

  return containerRef;
};
