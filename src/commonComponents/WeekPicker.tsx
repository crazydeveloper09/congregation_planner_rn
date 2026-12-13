import { accentTint, themedStyles, usePalette } from "../helpers/appearance";
import tinycolor from "tinycolor2";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { addDays, addMonths, eachWeekOfInterval, endOfMonth, isSameDay, isSameMonth, startOfMonth } from "date-fns";
import { useContext, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Text from "./ThemedText";
import { getLocales } from "expo-localization";
import { scheduleWeek, useScheduleDate } from "../contexts/ScheduleDateContext";
import { Context as SettingsContext } from "../contexts/SettingsContext";
import useLocaLization from "../hooks/useLocalization";
import { plannerTranslations } from "../screens/Planner/translations";

export default function WeekPicker({ showDays = false, markedDates = [], alignToContent = false }: {
  showDays?: boolean;
  markedDates?: Date[];
  alignToContent?: boolean;
}) {
  const styles = useStyles();
  const palette = usePalette();
  const { date, setDate } = useScheduleDate();
  const { state: { mainColor, fontIncrement } } = useContext(SettingsContext);
  const background = accentTint(palette.dark ? palette.accent : mainColor, palette.surface, 12);
  const selectedBackground = accentTint(palette.dark ? palette.accent : mainColor, palette.surface, 30);
  const accent = palette.dark ? palette.accent : tinycolor.mix(mainColor, "#13232e", 38).toHexString();
  const t = useLocaLization(plannerTranslations);
  const [browseMonth, setBrowseMonth] = useState<Date>();
  const locale = getLocales()[0].languageTag;
  const start = scheduleWeek(date);
  const dayMonth = new Intl.DateTimeFormat(locale, { day: "numeric", month: "long" });
  const monthLabel = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" });
  const weekLabel = (week: Date) => `${dayMonth.format(week)} – ${dayMonth.format(addDays(week, 6))}`;
  const weekday = new Intl.DateTimeFormat(locale, { weekday: "short" });

  return (
    <View style={[styles.container, alignToContent && styles.aligned]}>
      <View style={styles.week}>
        <Pressable accessibilityRole="button" accessibilityLabel={t.t("previousWeek")} style={[styles.arrow, { backgroundColor: background }]} onPress={() => setDate(addDays(date, -7))}>
          <MaterialCommunityIcons name="chevron-left" color={accent} size={24} />
        </Pressable>
        <Pressable style={[styles.rangeButton, { backgroundColor: background }]} accessibilityRole="button" accessibilityState={{ expanded: !!browseMonth }}
          accessibilityHint={t.t("chooseWeek")} onPress={() => setBrowseMonth(month => month ? undefined : startOfMonth(date))}>
          <Text accessibilityLiveRegion="polite" style={[styles.range, { fontSize: 15 + fontIncrement }]}>
            {weekLabel(start)}
          </Text>
          <MaterialCommunityIcons name={browseMonth ? "chevron-up" : "chevron-down"} color={accent} size={19} />
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel={t.t("nextWeek")} style={[styles.arrow, { backgroundColor: background }]} onPress={() => setDate(addDays(date, 7))}>
          <MaterialCommunityIcons name="chevron-right" color={accent} size={24} />
        </Pressable>
      </View>
      {browseMonth && (
        <View style={[styles.weekList, { borderColor: background }]}>
          <View style={styles.week}>
            <Pressable accessibilityRole="button" accessibilityLabel={t.t("previousMonth")} style={styles.arrow}
              onPress={() => setBrowseMonth(addMonths(browseMonth, -1))}>
              <MaterialCommunityIcons name="chevron-left" color={accent} size={23} />
            </Pressable>
            <Text accessibilityLiveRegion="polite" style={[styles.range, styles.month, { fontSize: 15 + fontIncrement }]}>
              {monthLabel.format(browseMonth)}
            </Text>
            <Pressable accessibilityRole="button" accessibilityLabel={t.t("nextMonth")} style={styles.arrow}
              onPress={() => setBrowseMonth(addMonths(browseMonth, 1))}>
              <MaterialCommunityIcons name="chevron-right" color={accent} size={23} />
            </Pressable>
          </View>
          {eachWeekOfInterval({ start: browseMonth, end: endOfMonth(browseMonth) }, { weekStartsOn: 1 }).map(week => {
            const selected = isSameDay(week, start);
            return (
              <Pressable key={week.getTime()} accessibilityRole="button" accessibilityState={{ selected }}
                style={[styles.weekOption, selected && { backgroundColor: selectedBackground }]}
                onPress={() => {
                  if (!selected) {
                    const day = addDays(week, (date.getDay() + 6) % 7);
                    const first = startOfMonth(browseMonth);
                    setDate(isSameMonth(day, browseMonth) ? day : day < first ? first : endOfMonth(browseMonth));
                  }
                  setBrowseMonth(undefined);
                }}>
                <Text style={[styles.optionLabel, { fontSize: 14 + fontIncrement }]}>{weekLabel(week)}</Text>
                {selected && <MaterialCommunityIcons name="check" color={accent} size={20} />}
              </Pressable>
            );
          })}
        </View>
      )}
      {showDays && (
        <View style={styles.days}>
          {Array.from({ length: 7 }, (_, index) => {
            const day = addDays(start, index);
            const selected = isSameDay(day, date);
            const marked = markedDates.some(mark => isSameDay(mark, day));
            return (
              <Pressable key={index} accessibilityRole="button" accessibilityState={{ selected }}
                accessibilityLabel={day.toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long" })}
                style={[styles.day, { backgroundColor: selected ? selectedBackground : background }, selected && { borderColor: accent }]} onPress={() => setDate(day)}>
                <Text numberOfLines={1} style={styles.weekday}>{weekday.format(day)}</Text>
                <Text style={[styles.number, { fontSize: 16 + fontIncrement }]}>{day.getDate()}</Text>
                <View style={[styles.dot, { backgroundColor: marked ? accent : "transparent" }]} />
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}

const useStyles = themedStyles(palette => StyleSheet.create({
  container: { width: "100%", maxWidth: 760, alignSelf: "center", paddingHorizontal: 16, marginVertical: 12, gap: 8 },
  aligned: { maxWidth: "100%", paddingHorizontal: 0 },
  week: { flexDirection: "row", alignItems: "center", gap: 8 },
  arrow: { width: 44, height: 44, alignItems: "center", justifyContent: "center", borderRadius: 10 },
  rangeButton: { flex: 1, borderRadius: 10, minHeight: 44, flexDirection: "row", alignItems: "center", justifyContent: "center", paddingHorizontal: 5, gap: 4 },
  range: { flexShrink: 1, textAlign: "center", fontFamily: "InterSemiBold", color: palette.text },
  month: { flex: 1 },
  weekList: { backgroundColor: palette.surface, borderRadius: 12, borderWidth: 1, padding: 5, gap: 2 },
  weekOption: { minHeight: 44, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8, paddingVertical: 6, paddingHorizontal: 12, borderRadius: 8 },
  optionLabel: { flexShrink: 1, fontFamily: "InterRegular", color: palette.text },
  days: { flexDirection: "row", gap: 4 },
  day: { flex: 1, minHeight: 58, alignItems: "center", justifyContent: "center", borderRadius: 8, borderWidth: 1, borderColor: "transparent" },
  weekday: { fontFamily: "InterRegular", fontSize: 11, color: palette.muted },
  number: { fontFamily: "InterSemiBold", color: palette.text },
  dot: { width: 4, height: 4, marginTop: 3, borderRadius: 2 },
}));
