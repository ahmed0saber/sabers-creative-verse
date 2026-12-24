// The state of the open windows. Each app has one window at most.

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface WindowState extends Rect {
  app: string;
  /** Stacking order: the highest is in front. */
  z: number;
  minimized: boolean;
  maximized: boolean;
  /** Shown on arrival, but not on phones: there it would hide the home screen. */
  welcome?: boolean;
}

export const MIN_WIDTH = 320;
export const MIN_HEIGHT = 220;

type Action =
  | { type: "open"; app: string; width: number; height: number }
  | { type: "focus" | "close" | "minimize" | "toggle-maximize"; app: string }
  | { type: "place"; app: string; rect: Rect }
  | { type: "minimize-all" };

/** The window in front, if any is showing. */
export const frontWindow = (windows: WindowState[]) =>
  windows
    .filter((w) => !w.minimized)
    .reduce<WindowState | undefined>((front, w) => (front && front.z > w.z ? front : w), undefined);

export const windowsReducer = (windows: WindowState[], action: Action): WindowState[] => {
  const nextZ = Math.max(0, ...windows.map((w) => w.z)) + 1;
  const update = (app: string, change: Partial<WindowState>) =>
    windows.map((w) => (w.app === app ? { ...w, ...change } : w));

  switch (action.type) {
    case "open": {
      const { app, width, height } = action;
      if (windows.some((w) => w.app === app)) {
        return update(app, { minimized: false, welcome: false, z: nextZ });
      }
      // Each new window sits a bit lower and further right than the last.
      const step = (windows.length % 6) * 32;
      return [
        ...windows,
        { app, width, height, x: 260 + step, y: 24 + step, z: nextZ, minimized: false, maximized: false },
      ];
    }
    case "focus":
      if (frontWindow(windows)?.app === action.app) return windows;
      return update(action.app, { minimized: false, z: nextZ });
    case "close":
      return windows.filter((w) => w.app !== action.app);
    case "minimize":
      return update(action.app, { minimized: true });
    case "toggle-maximize":
      return windows.map((w) => (w.app === action.app ? { ...w, maximized: !w.maximized } : w));
    case "place":
      return update(action.app, action.rect);
    case "minimize-all":
      return windows.map((w) => ({ ...w, minimized: true }));
  }
};
