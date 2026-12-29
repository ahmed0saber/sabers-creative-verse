import { useMemo, useSyncExternalStore } from "react";

// Slugs of the articles this visitor marked as read, as a JSON array.
const STORAGE_KEY = "portfolio-read-posts";

const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  // Fires for changes made in other tabs only.
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
};

// Storage can be blocked, and its content can be anything.
const readStorage = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? "[]";
  } catch {
    return "[]";
  }
};

const parseSlugs = (raw: string): string[] => {
  try {
    const slugs: unknown = JSON.parse(raw);
    return Array.isArray(slugs) ? slugs.filter((slug) => typeof slug === "string") : [];
  } catch {
    return [];
  }
};

export const setPostRead = (slug: string, isRead: boolean) => {
  const others = parseSlugs(readStorage()).filter((other) => other !== slug);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(isRead ? [...others, slug] : others));
  } catch {
    return;
  }
  listeners.forEach((listener) => listener());
};

/** Empty in the prerendered HTML; filled in right after the page loads. */
export const useReadPosts = (): ReadonlySet<string> => {
  const raw = useSyncExternalStore(subscribe, readStorage, () => "[]");
  return useMemo(() => new Set(parseSlugs(raw)), [raw]);
};
