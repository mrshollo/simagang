"use client";

import { useEffect } from "react";

export function AutoPrintTrigger() {
  useEffect(() => {
    // Wait for images to load before opening print dialog
    const timer = setTimeout(() => {
      window.print();
    }, 600);
    return () => clearTimeout(timer);
  }, []);

  return null;
}
