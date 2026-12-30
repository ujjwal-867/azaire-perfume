"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

const STORAGE_KEY = "azaire_theme";

export function ThemeToggle() {
  const [theme, setTheme] = useState<"dark" | "light">("light");
  const [squashing, setSquashing] = useState(false);

  useEffect(() => {
    const saved =
      typeof window !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null;
    const active = saved === "dark" || saved === "light" ? saved : "light";
    document.documentElement.setAttribute("data-theme", active);
    setTheme(active);
  }, []);

  const toggle = () => {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem(STORAGE_KEY, next);
    setTheme(next);
    setSquashing(false);
    requestAnimationFrame(() => setSquashing(true));
  };

  return (
    <button
      type="button"
      onClick={toggle}
      onAnimationEnd={() => setSquashing(false)}
      aria-label={
        theme === "dark" ? "Switch to Light Mood" : "Switch to Dark Mood"
      }
      title={theme === "dark" ? "Switch to Light Mood" : "Switch to Dark Mood"}
      className={`inline-flex items-center justify-center rounded-sm border border-[#d4af6a]/35 bg-[#141210] p-1.5 text-[#ebd09b] transition-transform duration-150 hover:border-[#d4af6a] hover:bg-[#d4af6a]/10 active:scale-90 ${
        squashing ? "az-toggle-squash" : ""
      }`}
    >
      {theme === "dark" ? (
        <Sun className="h-3.5 w-3.5 text-[#d4af6a]" />
      ) : (
        <Moon className="h-3.5 w-3.5 text-[#8f6a29]" />
      )}
    </button>
  );
}
