// Cozy (default) or gross mode. Saved in a cookie on each device.
export const MODE_COOKIE = "sketch-mode";
export type Mode = "cozy" | "gross";
export function parseMode(value: string | undefined): Mode {
  return value === "gross" ? "gross" : "cozy";
}
