"use client";

import * as React from "react";
import { Moon, Sun, Leaf } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const cycleTheme = () => {
    const nextTheme = {
      light: "dark",
      dark: "emerald",
      emerald: "light"
    }[theme as string] || "light";
    
    setTheme(nextTheme);
  };

  if (!mounted) {
    return (
      <Button
        variant="ghost"
        size="icon"
        aria-label="Ganti tema tampilan"
        className="rounded-full w-9 h-9 border border-border/50 bg-background/50 backdrop-blur-md text-foreground"
      >
        <span className="sr-only">Ganti tema tampilan</span>
      </Button>
    );
  }

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={cycleTheme}
      aria-label="Ganti tema tampilan"
      title="Ganti tema tampilan"
      className="rounded-full w-9 h-9 border border-border/50 bg-background/50 backdrop-blur-md text-foreground hover:bg-accent hover:text-accent-foreground relative"
    >
      <Sun aria-hidden="true" className={`absolute h-[1.2rem] w-[1.2rem] transition-all ${theme === 'light' ? 'rotate-0 scale-100' : 'rotate-90 scale-0 opacity-0'}`} />
      <Moon aria-hidden="true" className={`absolute h-[1.2rem] w-[1.2rem] transition-all ${theme === 'dark' ? 'rotate-0 scale-100' : 'rotate-90 scale-0 opacity-0'}`} />
      <Leaf aria-hidden="true" className={`absolute h-[1.2rem] w-[1.2rem] transition-all ${theme === 'emerald' ? 'rotate-0 scale-100' : 'rotate-90 scale-0 opacity-0'}`} />
      <span className="sr-only">Ganti tema tampilan</span>
    </Button>
  );
}
