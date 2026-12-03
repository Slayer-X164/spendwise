import { createBrowserStorage } from "@/lib/browserStorage";

export const settingsKey = "spendwise:settings:v1";
export const settingsStorage = createBrowserStorage(settingsKey);
export const themes = ["Light", "Dark", "System"] as const;
export type Theme = (typeof themes)[number];

export function getTheme(value: unknown): Theme {
  return value === "Light" || value === "Dark" ? value : "System";
}

export function readStoredTheme(raw: string | null): Theme {
  try {
    return getTheme(raw && JSON.parse(raw)?.preferences?.theme);
  } catch {
    return "System";
  }
}
