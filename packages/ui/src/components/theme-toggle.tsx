import * as React from "react";
import { Moon, Sun } from "lucide-react";

export type Theme = "light" | "dark" | "system";

interface ThemeToggleProps {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

export function ThemeToggle({ theme, setTheme }: ThemeToggleProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const timeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleMouseEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setIsOpen(true);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => setIsOpen(false), 150);
  };

  return (
    <div
      className="relative"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <button
        className="inline-flex items-center justify-center rounded-md h-9 w-9 hover:bg-accent hover:text-accent-foreground transition-colors cursor-pointer"
        aria-label="Toggle theme"
      >
        <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
        <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
      </button>
      {isOpen && (
        <div className="absolute right-0 top-full mt-2 z-[9999] min-w-[8rem] rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 p-2 shadow-lg">
          <button
            className="w-full text-left px-4 py-2 text-sm text-zinc-900 dark:text-zinc-100 rounded-md outline-none cursor-pointer hover:bg-cyan-400/15"
            onClick={() => { setTheme("light"); setIsOpen(false); }}
          >
            Light
          </button>
          <button
            className="w-full text-left px-4 py-2 text-sm text-zinc-900 dark:text-zinc-100 rounded-md outline-none cursor-pointer hover:bg-cyan-400/15"
            onClick={() => { setTheme("dark"); setIsOpen(false); }}
          >
            Dark
          </button>
          <button
            className="w-full text-left px-4 py-2 text-sm text-zinc-900 dark:text-zinc-100 rounded-md outline-none cursor-pointer hover:bg-cyan-400/15"
            onClick={() => { setTheme("system"); setIsOpen(false); }}
          >
            System
          </button>
        </div>
      )}
    </div>
  );
}
