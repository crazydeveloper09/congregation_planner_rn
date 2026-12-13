import { accentTint, usePalette } from "../helpers/appearance";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useContext } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Text from "./ThemedText";
import { Context as SettingsContext } from "../contexts/SettingsContext";
import tinycolor from "tinycolor2";

type Icon = keyof typeof MaterialCommunityIcons.glyphMap;
const filterIcons = ["format-list-bulleted", "account-check-outline"] as const;

export default function TopMenu({ state, data, updateState, icons = filterIcons, alignToContent = false }: {
  state: string;
  data: string[];
  updateState: (item: string) => void;
  icons?: readonly Icon[];
  alignToContent?: boolean;
}) {
  const palette = usePalette();
  const { state: { mainColor, fontIncrement } } = useContext(SettingsContext);
  const selectedColor = palette.dark ? palette.accent : tinycolor.mix(mainColor, "#142533", 55).toHexString();
  const selectedBackground = accentTint(palette.dark ? palette.accent : mainColor, palette.surface, 23);
  const trackColor = accentTint(palette.dark ? palette.accent : mainColor, palette.surface, 6);
  if (!data.length) return null;

  return (
    <View style={[styles.bar, alignToContent && styles.aligned]}>
      <View style={[styles.track, { backgroundColor: trackColor }]}>
        {data.map((item, index) => {
          const selected = state === item;
          const color = selected ? selectedColor : palette.muted;
          const icon = icons[index];
          return (
            <Pressable key={item} accessibilityRole="button" accessibilityState={{ selected }} onPress={() => updateState(item)}
              style={({ pressed }) => [styles.item, selected && { backgroundColor: selectedBackground }, pressed && styles.pressed]}>
              {icon && <MaterialCommunityIcons name={icon} color={color} size={19} />}
              <Text style={[styles.label, { fontSize: 13 + fontIncrement, color }]}>{item}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { width: "100%", maxWidth: 520, alignSelf: "center", paddingHorizontal: 16, marginVertical: 5 },
  aligned: { maxWidth: "100%", paddingHorizontal: 0 },
  track: { flexDirection: "row", padding: 4, gap: 4, borderRadius: 16 },
  item: { flex: 1, minHeight: 44, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, padding: 6, borderRadius: 12 },
  label: { flexShrink: 1, textAlign: "center", fontFamily: "InterSemiBold" },
  pressed: { opacity: 0.75 },
});
