"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { useReducedMotion } from "framer-motion";
import type { CorbelPalette, CorbelTheme } from "./CorbelPrimitives";

const STORAGE_KEY = "corbel-appearance";

interface Appearance {
  theme: CorbelTheme;
  palette: CorbelPalette;
}

const VALID_THEMES: CorbelTheme[] = ["light", "dark"];
const VALID_PALETTES: CorbelPalette[] = ["pastel", "ocean", "sage", "mono"];

const SERVER_SNAPSHOT: Appearance = {
  theme: "light",
  palette: "pastel",
};

let currentAppearance: Appearance = SERVER_SNAPSHOT;
let hydrated = false;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

function readStored(): Appearance {
  if (typeof window === "undefined") return SERVER_SNAPSHOT;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return SERVER_SNAPSHOT;
    const parsed = JSON.parse(raw) as Partial<Appearance>;
    return {
      theme: VALID_THEMES.includes(parsed.theme as CorbelTheme)
        ? (parsed.theme as CorbelTheme)
        : SERVER_SNAPSHOT.theme,
      palette: VALID_PALETTES.includes(parsed.palette as CorbelPalette)
        ? (parsed.palette as CorbelPalette)
        : SERVER_SNAPSHOT.palette,
    };
  } catch {
    return SERVER_SNAPSHOT;
  }
}

function writeAppearance(next: Appearance) {
  if (
    next.theme === currentAppearance.theme &&
    next.palette === currentAppearance.palette
  ) {
    return;
  }
  currentAppearance = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota or private-mode errors
  }
  notify();
}

function subscribe(listener: () => void) {
  listeners.add(listener);

  const onStorage = (e: StorageEvent) => {
    if (e.key !== STORAGE_KEY) return;
    const next = readStored();
    if (
      next.theme !== currentAppearance.theme ||
      next.palette !== currentAppearance.palette
    ) {
      currentAppearance = next;
      notify();
    }
  };

  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot() {
  return currentAppearance;
}

function getServerSnapshot() {
  return SERVER_SNAPSHOT;
}

export function useCorbelTheme() {
  const reduce = useReducedMotion();
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  // Hydrate saved preference from localStorage once on the client
  useEffect(() => {
    if (hydrated) return;
    hydrated = true;
    const stored = readStored();
    if (
      stored.theme !== currentAppearance.theme ||
      stored.palette !== currentAppearance.palette
    ) {
      currentAppearance = stored;
      notify();
    }
  }, []);

  const setPalette = useCallback((palette: CorbelPalette) => {
    writeAppearance({ ...currentAppearance, palette });
  }, []);

  const toggleTheme = useCallback(
    (btn?: HTMLElement | null) => {
      const next: Appearance = {
        ...currentAppearance,
        theme: currentAppearance.theme === "dark" ? "light" : "dark",
      };

      const doc = document as Document & {
        startViewTransition?: (cb: () => void) => { ready: Promise<void> };
      };

      if (!doc.startViewTransition || reduce || !btn) {
        writeAppearance(next);
        return;
      }

      const r = btn.getBoundingClientRect();
      const x = r.left + r.width / 2;
      const y = r.top + r.height / 2;
      const end = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      doc
        .startViewTransition(() => {
          flushSync(() => {
            writeAppearance(next);
          });
        })
        .ready.then(() => {
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${end}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 600,
              easing: "cubic-bezier(.65,0,.35,1)",
              pseudoElement: "::view-transition-new(root)",
            }
          );
        })
        .catch(() => {});
    },
    [reduce]
  );

  return {
    theme: state.theme,
    palette: state.palette,
    setPalette,
    toggleTheme,
  };
}