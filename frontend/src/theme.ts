// Design tokens for PandaPausa (from /app/design_guidelines.json). Light theme only.
import { useMemo } from "react";
import { Appearance, StyleSheet, useColorScheme } from "react-native";

export type ColorScheme = "light" | "dark";

const light = {
  surface: "#FFF9F5",
  onSurface: "#2D3142",
  surfaceSecondary: "#FFFFFF",
  onSurfaceSecondary: "#2D3142",
  surfaceTertiary: "#F0F4F8",
  onSurfaceTertiary: "#4F5D75",
  surfaceInverse: "#2D3142",
  onSurfaceInverse: "#FFFFFF",
  muted: "#5F6B80",

  brand: "#FF8FAB",
  onBrand: "#FFFFFF",
  brandPrimary: "#D6336C",
  onBrandPrimary: "#FFFFFF",
  brandSecondary: "#FFE5EC",
  onBrandSecondary: "#B0234F",
  brandTertiary: "#FFC2D1",
  onBrandTertiary: "#2D3142",

  success: "#83C5BE",
  onSuccess: "#FFFFFF",
  warning: "#FFD166",
  onWarning: "#2D3142",
  error: "#E29578",
  onError: "#FFFFFF",
  info: "#8ECAE6",
  onInfo: "#2D3142",

  border: "#FFE5EC",
  borderStrong: "#FFC2D1",
  divider: "#F0F4F8",
  scrim: "rgba(45,49,66,0.92)",
};

export type ThemeColors = typeof light;

export const defaultScheme = "light" satisfies ColorScheme;

export const themes: { light: ThemeColors; dark?: ThemeColors } = { light };

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48 };
export const radius = { sm: 6, md: 12, lg: 20, pill: 999 };
export const fonts = {
  display: "Fredoka-SemiBold",
  displayBold: "Fredoka-Bold",
  text: "Nunito-Regular",
  textBold: "Nunito-Bold",
  textHeavy: "Nunito-ExtraBold",
};

export function setColorScheme(scheme: ColorScheme | null) {
  Appearance.setColorScheme?.(scheme ?? "unspecified");
}

setColorScheme?.(themes.dark ? null : defaultScheme);

export function useTheme(): { scheme: ColorScheme; colors: ThemeColors } {
  const system = useColorScheme();
  const scheme: ColorScheme = (system === "light" || system === "dark") && themes[system] ? system : defaultScheme;
  return { scheme, colors: themes[scheme] ?? themes.light };
}

export function makeStyles<T extends StyleSheet.NamedStyles<T> | StyleSheet.NamedStyles<any>>(
  factory: (colors: ThemeColors) => T & StyleSheet.NamedStyles<any>,
): () => T {
  return function useStyles(): T {
    const { colors } = useTheme();
    return useMemo(() => StyleSheet.create(factory(colors)), [colors]);
  };
}
