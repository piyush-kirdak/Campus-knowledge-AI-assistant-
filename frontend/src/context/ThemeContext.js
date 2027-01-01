"use client";

import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useSyncExternalStore,
} from "react";
import { APP_CONFIG } from "@/lib/constants";

const ThemeContext = createContext(null);
const listeners = new Set();

function emitThemeChange() {
  listeners.forEach((listener) => listener());
}

/**
 * Applies the selected theme to the <html> element so both
 * CSS variables ([data-theme="..."]) and Tailwind dark: classes update.
 */
function applyThemeToDocument(theme) {
  const root = document.documentElement;
  root.setAttribute("data-theme", theme);
  root.classList.toggle("dark", theme === "dark");
}

/**
 * Reads the active theme from localStorage, falling back to the OS preference.
 */
function getStoredOrSystemTheme() {
  if (typeof window === "undefined") return "light";
  try {
    const saved = window.localStorage.getItem(APP_CONFIG.themeStorageKey);
    if (saved === "light" || saved === "dark") {
      return saved;
    }
  } catch {
    // Ignore storage access errors (e.g., restricted browsing mode)
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function subscribe(listener) {
  listeners.add(listener);

  // Sync theme across multiple browser tabs
  function handleStorage(event) {
    if (event.key === APP_CONFIG.themeStorageKey) {
      applyThemeToDocument(getStoredOrSystemTheme());
      listener();
    }
  }

  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

function getServerSnapshot() {
  return "light";
}

/**
 * Provides global light/dark theme state and toggle actions.
 */
export function ThemeProvider({ children }) {
  const theme = useSyncExternalStore(
    subscribe,
    getStoredOrSystemTheme,
    getServerSnapshot
  );

  // Re-apply theme on mount (also covers React Strict Mode dev remounts)
  useLayoutEffect(() => {
    applyThemeToDocument(theme);
  }, [theme]);

  const setTheme = useCallback((nextTheme) => {
    if (nextTheme !== "light" && nextTheme !== "dark") return;
    try {
      window.localStorage.setItem(APP_CONFIG.themeStorageKey, nextTheme);
    } catch {
      // Ignore storage access errors
    }
    applyThemeToDocument(nextTheme);
    emitThemeChange();
  }, []);

  const toggleTheme = useCallback(() => {
    const current = getStoredOrSystemTheme();
    setTheme(current === "dark" ? "light" : "dark");
  }, [setTheme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

/**
 * Hook for reading and updating the active theme inside client components.
 */
export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
