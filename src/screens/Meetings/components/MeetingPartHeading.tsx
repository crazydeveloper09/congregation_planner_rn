import { usePalette } from "../../../helpers/appearance";
import { useContext } from "react";
import { StyleSheet, View } from "react-native";
import Text from "../../../commonComponents/ThemedText";
import { Context as SettingsContext } from "../../../contexts/SettingsContext";
import useLocaLization from "../../../hooks/useLocalization";
import { chooseFontColorAndIcon } from "../Assignments/helpers/types";
import { meetingAssignmentTranslations } from "../Assignments/translations";

export default function MeetingPartHeading({ type }: { type: string }) {
  const { state: { fontIncrement } } = useContext(SettingsContext);
  const t = useLocaLization(meetingAssignmentTranslations);
  const { dark } = usePalette();
  const { icon, backgroundColor, foregroundColor } = chooseFontColorAndIcon(type, fontIncrement, dark);
  return (
    <View style={[styles.heading, { backgroundColor }]}>
      {icon}
      <Text accessibilityRole="header" style={[styles.title, { fontSize: 15 + fontIncrement, color: foregroundColor }]}>
        {t.t(type, { defaultValue: type })}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  heading: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 9, paddingHorizontal: 11, borderRadius: 8 },
  title: { flex: 1, fontFamily: "InterSemiBold" },
});
