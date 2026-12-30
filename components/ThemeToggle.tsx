"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

const STORAGE_KEY = "azaire_theme";

export function ThemeToggle() {
  const [theme, setTheme] = useState<"dark" | "light">("light");

  useEffect(() => {
    const saved =
      typeof window !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null;
    if (saved === "dark" || saved === "light") {
      document.documentElement.setAttribute("data-theme", saved);
      setTheme(saved);
    } else {
      document.documentElement.setAttribute("data-theme", "light");
    }
  }, []);

  const toggle = () => {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem(STORAGE_KEY, next);
    setTheme(next);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={
        theme === "dark" ? "Switch to Light Mood" : "Switch to Dark Mood"
      }
      title={theme === "dark" ? "Switch to Light Mood" : "Switch to Dark Mood"}
      className="inline-flex items-center justify-center rounded-sm border border-[#d4af6a]/35 bg-[#141210] p-1.5 text-[#ebd09b] transition-all hover:border-[#d4af6a] hover:bg-[#d4af6a]/10"
    >
      {theme === "dark" ? (
        <Sun className="h-3.5 w-3.5 text-[#d4af6a]" />
      ) : (
        <Moon className="h-3.5 w-3.5 text-[#8f6a29]" />
      )}
    </button>
  );
}
