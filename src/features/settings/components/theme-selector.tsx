"use client";
import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";

const options = ["light", "dark", "system"] as const;
const labels = { light: "Light", dark: "Dark", system: "System" };
const subscribe = () => () => {};

export function ThemeSelector() {
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  return (
    <div className="grid grid-cols-3 gap-2" aria-label="Theme preference">
      {options.map((option) => (
        <button
          aria-pressed={mounted && theme === option}
          className={`rounded-lg border px-3 py-2.5 text-sm font-medium capitalize transition-colors ${mounted && theme === option ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-muted"}`}
          key={option}
          onClick={() => setTheme(option)}
          type="button"
        >
          {labels[option]}
        </button>
      ))}
    </div>
  );
}
