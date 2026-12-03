"use client";

import { useEffect } from "react";
import { readStoredTheme, settingsStorage } from "../storage";

export default function ThemeSync() {
  useEffect(() => {
    function applyTheme() {
      const theme = readStoredTheme(settingsStorage.read());
      if (theme === "System") {
        delete document.documentElement.dataset.theme;
      } else {
        document.documentElement.dataset.theme = theme.toLowerCase();
      }
    }

    applyTheme();
    return settingsStorage.subscribe(applyTheme);
  }, []);

  return null;
}
