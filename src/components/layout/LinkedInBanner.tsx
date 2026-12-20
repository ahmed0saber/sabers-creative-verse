"use client";

import { useSyncExternalStore } from "react";
import { Linkedin, X } from "lucide-react";

const STORAGE_KEY = "linkedin-banner-dismissed";

const listeners = new Set<() => void>();
let hiddenWithoutStorage = false;

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const readDismissed = () => {
  try {
    return sessionStorage.getItem(STORAGE_KEY) === "true";
  } catch {
    return false;
  }
};

// Render nothing on the server; the client decides once it can read
// sessionStorage, so a dismissed banner never flashes after a refresh.
const readDismissedOnServer = () => true;

const dismiss = () => {
  try {
    sessionStorage.setItem(STORAGE_KEY, "true");
  } catch {
    // Storage unavailable (e.g. privacy mode): hide for this page view only.
    hiddenWithoutStorage = true;
  }
  listeners.forEach((listener) => listener());
};

const LinkedInBanner = () => {
  const dismissed = useSyncExternalStore(
    subscribe,
    () => hiddenWithoutStorage || readDismissed(),
    readDismissedOnServer,
  );

  if (dismissed) return null;

  return (
    <a
      href="https://www.linkedin.com/in/ahmed0saber/"
      target="_blank"
      rel="noopener noreferrer"
      className="linkedin-banner"
    >
      <div className="linkedin-banner-icon">
        <Linkedin className="w-4 h-4" />
      </div>
      <span className="linkedin-banner-text">
        My portfolio may get outdated, but my LinkedIn doesn't — let's connect!
      </span>
      <button
        className="linkedin-banner-close"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          dismiss();
        }}
        aria-label="Dismiss banner"
      >
        <X className="w-[18px] h-[18px]" />
      </button>
    </a>
  );
};

export default LinkedInBanner;
