import { usePalette } from "../../../helpers/appearance";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useContext } from "react";
import { View } from "react-native";
import Text from "../../../commonComponents/ThemedText";
import { useScheduleCardStyles } from "../../../commonComponents/scheduleCardStyles";
import { Context as SettingsContext } from "../../../contexts/SettingsContext";

export default function SectionTitle({ iconName, value }: {
  iconName: keyof typeof MaterialCommunityIcons.glyphMap;
  value: string;
}) {
  const scheduleCardStyles = useScheduleCardStyles();
  const palette = usePalette();
  const { state: { mainColor, fontIncrement } } = useContext(SettingsContext);

  return (
    <View style={[scheduleCardStyles.header, { borderLeftColor: mainColor }]}>
      <MaterialCommunityIcons name={iconName} size={22} color={palette.dark ? palette.accent : mainColor} />
      <Text accessibilityRole="header" style={[scheduleCardStyles.heading, { flex: 1, fontSize: 17 + fontIncrement }]}>
        {value}
      </Text>
    </View>
  );
}
