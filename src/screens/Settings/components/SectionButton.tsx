import { themedStyles, usePalette } from "../../../helpers/appearance";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useContext } from "react";
import { Pressable, StyleSheet } from "react-native";
import Text from "../../../commonComponents/ThemedText";
import tinycolor from "tinycolor2";
import { useScheduleCardStyles } from "../../../commonComponents/scheduleCardStyles";
import { Context as SettingsContext } from "../../../contexts/SettingsContext";

export type SectionIcon = keyof typeof MaterialCommunityIcons.glyphMap;

export default function SectionButton({ iconName, description, onPress, destructive = false }: {
  iconName: SectionIcon;
  description: string;
  onPress: () => void;
  destructive?: boolean;
}) {
  const scheduleCardStyles = useScheduleCardStyles();
  const styles = useStyles();
  const palette = usePalette();
  const { state: { mainColor, fontIncrement } } = useContext(SettingsContext);
  const iconColor = destructive ? palette.danger : palette.dark ? palette.accent : tinycolor.mix(mainColor, "#142533", 36).toHexString();

  return (
    <Pressable accessibilityRole="button" onPress={onPress}
      style={({ pressed }) => [styles.row, !destructive && scheduleCardStyles.separator, pressed && styles.pressed]}>
      <MaterialCommunityIcons name={iconName} size={21} color={iconColor} />
      <Text style={[scheduleCardStyles.heading, styles.label, { fontSize: 15 + fontIncrement }, destructive && { color: iconColor }]}>
        {description}
      </Text>
      {!destructive && <MaterialCommunityIcons name="chevron-right" size={20} color={palette.muted} />}
    </Pressable>
  );
}

const useStyles = themedStyles(palette => StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 52, paddingHorizontal: 16, paddingVertical: 9 },
  label: { flex: 1 },
  pressed: { backgroundColor: palette.field },
}));
