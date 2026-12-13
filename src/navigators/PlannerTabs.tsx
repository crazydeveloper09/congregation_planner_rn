import { accentTint, usePalette } from "../helpers/appearance";
import {
  CommonActions, createNavigatorFactory, DefaultNavigatorOptions, ParamListBase,
  TabActionHelpers, TabNavigationState, TabRouter, TabRouterOptions, useNavigationBuilder,
} from "@react-navigation/native";
import { createContext, useContext, useEffect, useState } from "react";
import { Keyboard, Platform, Pressable, StyleSheet, View } from "react-native";
import Text from "../commonComponents/ThemedText";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { MaterialBottomTabNavigationEventMap, MaterialBottomTabNavigationOptions } from "@react-navigation/material-bottom-tabs";
import { Context as SettingsContext } from "../contexts/SettingsContext";
import tinycolor from "tinycolor2";

type State = TabNavigationState<ParamListBase>;
type Options = MaterialBottomTabNavigationOptions;
type Events = MaterialBottomTabNavigationEventMap;
type Props = DefaultNavigatorOptions<ParamListBase, State, Options, Events> & TabRouterOptions;

const DockInset = createContext(0);
export const usePlannerDockInset = () => useContext(DockInset);

export const settingsRoute = "Settings Navigator";

function PlannerTabs(props: Props) {
  const { state, descriptors, navigation, NavigationContent } =
    useNavigationBuilder<State, TabRouterOptions, TabActionHelpers<ParamListBase>, Options, Events>(TabRouter, props);
  const active = state.routes[state.index];
  const [visited, setVisited] = useState<string[]>([]);
  const [keyboard, setKeyboard] = useState(false);
  const [dockHeight, setDockHeight] = useState(0);
  const insets = useSafeAreaInsets();
  const palette = usePalette();
  const { state: { mainColor, fontIncrement } } = useContext(SettingsContext);

  useEffect(() => {
    setVisited(keys => keys.includes(active.key) ? keys : [...keys, active.key]);
  }, [active.key]);

  useEffect(() => {
    const show = Keyboard.addListener(Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow", () => setKeyboard(true));
    const hide = Keyboard.addListener(Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide", () => setKeyboard(false));
    return () => { show.remove(); hide.remove(); };
  }, []);

  const showDock = !keyboard && active.name !== settingsRoute;
  const bottomInset = Math.max(insets.bottom, 8);
  const clearance = showDock ? dockHeight || 70 + bottomInset : 0;
  const accentText = palette.dark ? palette.accent : tinycolor.mix(mainColor, "#000", 28).toHexString();
  return (
    <NavigationContent>
      <DockInset.Provider value={clearance}>
      <View style={styles.shell}>
        <View style={styles.content}>
          {state.routes.map(route => {
            if (active.key !== route.key && !visited.includes(route.key)) return null;
            const stackIndex = route.state?.index ?? 0;
            const screenName = route.state?.routes[stackIndex]?.name;
            const isForm = screenName?.endsWith(" New") || screenName?.endsWith(" Edit");
            // Forms reserve room inside their scroll view so their background reaches under the dock.
            const reserveDock = stackIndex > 0 && !isForm;
            return (
              <View
                key={route.key}
                style={active.key === route.key ? [styles.content, reserveDock && { paddingBottom: clearance }] : styles.hidden}
              >
                {descriptors[route.key].render()}
              </View>
            );
          })}
        </View>
        {showDock && (
          <View pointerEvents="box-none" onLayout={event => setDockHeight(event.nativeEvent.layout.height)}
            style={[styles.dock, { paddingBottom: bottomInset }]}>
            <View style={[styles.pill, {
              backgroundColor: accentTint(palette.dark ? palette.accent : mainColor, palette.surface, 6),
              borderColor: palette.dark ? palette.border : tinycolor(mainColor).setAlpha(0.12).toRgbString(),
            }]}>
              {state.routes.filter(route => route.name !== settingsRoute).map(route => {
                const selected = active.key === route.key;
                const { options } = descriptors[route.key];
                const label = options.tabBarLabel ?? route.name;
                const color = selected ? accentText : palette.muted;
                return (
                  <Pressable key={route.key} accessibilityRole="tab" accessibilityLabel={label} accessibilityState={{ selected }}
                    style={[styles.tab, selected && { backgroundColor: accentTint(palette.accent, palette.surface, 16) }]}
                    onPress={() => {
                      const event = navigation.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
                      if (!selected && !event.defaultPrevented) {
                        navigation.dispatch({ ...CommonActions.navigate({ name: route.name, merge: true }), target: state.key });
                      }
                    }}>
                    {typeof options.tabBarIcon === "function" && options.tabBarIcon({ focused: selected, color })}
                    <Text numberOfLines={1} style={[styles.label, { color, fontSize: 10 + fontIncrement }]}>{label}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}
      </View>
      </DockInset.Provider>
    </NavigationContent>
  );
}

export default createNavigatorFactory<State, Options, Events, typeof PlannerTabs>(PlannerTabs);

const styles = StyleSheet.create({
  shell: { flex: 1 },
  content: { flex: 1 },
  hidden: { display: "none" },
  dock: { position: "absolute", bottom: 0, left: 0, right: 0, paddingTop: 8, paddingHorizontal: 14, alignItems: "center", backgroundColor: "transparent" },
  pill: {
    width: "100%", maxWidth: 560, flexDirection: "row", padding: 5, borderRadius: 34,
    borderWidth: StyleSheet.hairlineWidth, elevation: 5, shadowColor: "#203447",
    shadowOpacity: 0.13, shadowRadius: 10, shadowOffset: { width: 0, height: 3 },
  },
  tab: { flex: 1, minWidth: 0, minHeight: 52, paddingHorizontal: 2, borderRadius: 28, alignItems: "center", justifyContent: "center", gap: 3 },
  label: { maxWidth: "100%", fontFamily: "MontserratSemiBold" },
});
