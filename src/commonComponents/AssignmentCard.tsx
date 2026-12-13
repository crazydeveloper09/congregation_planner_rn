import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useContext } from "react";
import { StyleSheet, View } from "react-native";
import { Button } from "react-native-paper";
import { mainTranslations } from "../../localization";
import { scheduleDate } from "../contexts/ScheduleDateContext";
import { Context as SettingsContext } from "../contexts/SettingsContext";
import { usePalette } from "../helpers/appearance";
import { appLanguage } from "../i18n/languages";
import useLocaLization from "../hooks/useLocalization";
import { useScheduleCardStyles } from "./scheduleCardStyles";
import Text from "./ThemedText";

export default function AssignmentCard({ date, category, title, detail, icon, accent, onCalendar }: {
  date: string | Date;
  category?: string;
  title: string;
  detail?: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  accent?: string;
  onCalendar: () => void;
}) {
  const palette = usePalette();
  const card = useScheduleCardStyles();
  const t = useLocaLization(mainTranslations);
  const { state: { fontIncrement } } = useContext(SettingsContext);
  const displayDate = scheduleDate(date).toLocaleDateString(appLanguage(), {
    weekday: "short", day: "numeric", month: "long", year: "numeric",
  });
  const color = accent ?? palette.accent;

  return (
    <View style={[card.card, card.listCard]}>
      <View style={[card.header, styles.header, { borderLeftColor: color }]}>
        <MaterialCommunityIcons name={icon} color={color} size={22} />
        <View style={styles.copy}>
          <Text style={[card.caption, { fontSize: 13 + fontIncrement }]}>{displayDate}</Text>
          {!!category && <Text style={[card.caption, { fontSize: 13 + fontIncrement }]}>{category}</Text>}
          <Text style={[card.heading, { fontSize: 16 + fontIncrement }]}>{title}</Text>
          {!!detail && <Text style={[card.caption, { fontSize: 14 + fontIncrement }]}>{detail}</Text>}
        </View>
      </View>
      <View style={[card.separator, styles.actions]}>
        <Button compact icon="calendar-month-outline" onPress={onCalendar}
          labelStyle={[styles.actionLabel, { fontSize: 13 + fontIncrement }]}>
          {t.t("addToCalendar")}
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingVertical: 11 },
  copy: { flex: 1, gap: 3 },
  actions: { paddingHorizontal: 10, paddingVertical: 2 },
  actionLabel: { fontFamily: "InterSemiBold" },
});
