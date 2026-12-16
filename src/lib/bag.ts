"use client";

import { useSyncExternalStore } from "react";

/*
 * Minimal in-memory shopping bag shared by the product cards and the header
 * counter. Swap this for a real cart when the shop is connected.
 */
let items: readonly string[] = [];
const listeners = new Set<() => void>();
const EMPTY: readonly string[] = [];

export function toggleBag(id: string) {
  items = items.includes(id) ? items.filter((x) => x !== id) : [...items, id];
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

/** ids of the products currently in the bag */
export const useBag = () =>
  useSyncExternalStore(
    subscribe,
    () => items,
    () => EMPTY,
  );
