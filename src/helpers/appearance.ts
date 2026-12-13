import { useTheme } from "react-native-paper";
import tinycolor from "tinycolor2";

export type AppearanceMode = "system" | "light" | "dark";

export const lightPalette = {
  background: "#eef4f7",
  surface: "#fff",
  field: "#f6f9fa",
  border: "#d7e3ea",
  text: "#142533",
  muted: "#435566",
  danger: "#a43b30",
};

export const darkPalette = {
  background: "#111820",
  surface: "#1a2430",
  field: "#222f3d",
  border: "#415363",
  text: "#edf4f8",
  muted: "#b1c2cf",
  danger: "#ffb4a8",
};

export type Palette = typeof lightPalette;

export function usePalette() {
  const { dark, colors } = useTheme();
  return { ...(dark ? darkPalette : lightPalette), dark, accent: colors.primary };
}

export function accentTint(color: string, surface: string, strength: number) {
  return tinycolor.mix(surface, color, strength).toHexString();
}

export function readableAccent(color: string) {
  for (let amount = 0; amount <= 100; amount += 5) {
    const candidate = accentTint(color, "#fff", 100 - amount);
    if (tinycolor.readability(candidate, darkPalette.field) >= 4.5) return candidate;
  }
  return "#fff";
}

export function themedStyles<T>(createStyles: (palette: Palette) => T) {
  const light = createStyles(lightPalette);
  const dark = createStyles(darkPalette);
  return function useThemedStyles() {
    return useTheme().dark ? dark : light;
  };
}
