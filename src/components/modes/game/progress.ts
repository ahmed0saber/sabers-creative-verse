import { useMemo, useSyncExternalStore } from "react";
import { allSections, type SectionKey } from "@/lib/portfolio";

// The places the visitor has been to, remembered between visits.

const STORAGE_KEY = "game-visited";
const listeners = new Set<() => void>();
let saved: string | undefined;

const read = () => {
  if (saved === undefined) {
    try {
      saved = localStorage.getItem(STORAGE_KEY) ?? "";
    } catch {
      saved = ""; // Storage can be blocked. Progress then lasts until the page closes.
    }
  }
  return saved;
};

const write = (value: string) => {
  saved = value;
  try {
    localStorage.setItem(STORAGE_KEY, value);
  } catch {
    // See above.
  }
  listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const markVisited = (key: SectionKey) => {
  const keys = read().split(",").filter(Boolean);
  if (!keys.includes(key)) write([...keys, key].join(","));
};

export const resetVisited = () => write("");

export const useVisited = (): Set<SectionKey> => {
  const value = useSyncExternalStore(subscribe, read, () => "");
  return useMemo(() => {
    const keys = value.split(",");
    return new Set(allSections.map(({ key }) => key).filter((key) => keys.includes(key)));
  }, [value]);
};
