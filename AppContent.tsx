// App.tsx

import { useContext, useEffect, useMemo } from "react";
import { Context as SettingsContext } from "./src/contexts/SettingsContext"; // make sure this is exported
import { navigationRef } from './src/RootNavigation';
import { DarkTheme, DefaultTheme, NavigationContainer } from "@react-navigation/native";
import SwitchNavigator from "./src/navigators/Switch";
import { Provider as PaperProvider } from "react-native-paper";
import { buildTheme } from "./src/helpers/colors";
import { useColorScheme } from "react-native";
import { ThemeProvider as RneThemeProvider, createTheme } from "@rneui/themed";

export const AppContent = () => {
  const { state: settingsState, loadColor } = useContext(SettingsContext);

  const systemScheme = useColorScheme();
  const dark = settingsState.appearance === "dark" || (settingsState.appearance === "system" && systemScheme === "dark");
  const theme = useMemo(() => buildTheme(settingsState.mainColor, dark), [settingsState.mainColor, dark]);
  const rneTheme = useMemo(() => createTheme({
    mode: dark ? "dark" : "light",
    ...(dark && { darkColors: { primary: theme.colors.primary, background: theme.colors.background, black: theme.colors.onSurface } }),
  }), [dark, theme]);

  useEffect(() => {
    loadColor();
  }, []);

  if (!settingsState.loaded) return null;

  const navigationBase = dark ? DarkTheme : DefaultTheme;
  const navigationTheme = dark ? {
    ...navigationBase,
    colors: {
      ...navigationBase.colors,
      primary: theme.colors.primary,
      background: theme.colors.background,
      card: theme.colors.surface,
      text: theme.colors.onSurface,
      border: theme.colors.outline,
    },
  } : navigationBase;

  return (
    <PaperProvider theme={theme}>
      <RneThemeProvider theme={rneTheme}>
        <NavigationContainer ref={navigationRef} theme={navigationTheme}>
          <SwitchNavigator />
        </NavigationContainer>
      </RneThemeProvider>
    </PaperProvider>
  );
};
